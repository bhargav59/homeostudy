/**
 * Import script for enriching reference.db from JSON data files.
 *
 * Usage: npx ts-node scripts/import-json-data.ts
 *
 * This script imports data from the 7 JSON files in the parent directory
 * (materia_medica.json, relationships.json, kent_repertory.json, etc.)
 * into the existing reference.db WITHOUT rebuilding from scratch.
 *
 * It is additive — it adds new entries and updates existing ones
 * using INSERT OR IGNORE / INSERT OR REPLACE patterns.
 */

/* eslint-disable @typescript-eslint/no-var-requires */
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'assets', 'databases', 'reference.db');
const JSON_DIR = path.join(__dirname, '..', '..');

function loadJSON(filename: string): any {
  const filePath = path.join(JSON_DIR, filename);
  if (!fs.existsSync(filePath)) {
    console.log(`[skip] ${filename} not found`);
    return null;
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

// ============================================================
// Name normalization + remedy lookup helpers
// ============================================================

interface RemedyLookup {
  byNameNorm: Map<string, { id: number; abbr: string; name: string }>;
  byAbbr: Map<string, { id: number; abbr: string; name: string }>;
}

function normalizeName(name: string): string {
  return name.trim().replace(/\.$/, '').toUpperCase();
}

function buildRemedyLookup(db: any): RemedyLookup {
  const rows = db.prepare('SELECT id, abbr, name FROM remedies').all() as {
    id: number;
    abbr: string;
    name: string;
  }[];

  const byNameNorm = new Map<string, { id: number; abbr: string; name: string }>();
  const byAbbr = new Map<string, { id: number; abbr: string; name: string }>();

  for (const r of rows) {
    byNameNorm.set(normalizeName(r.name), r);
    byAbbr.set(r.abbr.toUpperCase(), r);
  }

  return { byNameNorm, byAbbr };
}

function findRemedy(
  lookup: RemedyLookup,
  name: string,
): { id: number; abbr: string; name: string } | null {
  // Try exact normalized name match
  const norm = normalizeName(name);
  if (lookup.byNameNorm.has(norm)) return lookup.byNameNorm.get(norm)!;

  // Try abbreviation match
  if (lookup.byAbbr.has(norm)) return lookup.byAbbr.get(norm)!;

  return null;
}

// ============================================================
// MATERIA MEDICA importer
// ============================================================

function importMateriaMedica(db: any, lookup: RemedyLookup) {
  const data = loadJSON('materia_medica.json');
  if (!data) return;

  console.log(`\n[mm] Processing ${data.total} materia medica entries...`);

  // Get existing mm_entries to avoid duplication
  const existingEntries = new Set<string>();
  const rows = db
    .prepare('SELECT book_id, remedy_id FROM mm_entries')
    .all() as { book_id: number; remedy_id: number }[];
  for (const r of rows) {
    existingEntries.add(`${r.book_id}-${r.remedy_id}`);
  }

  // Name alias map for the 6 known Boericke entries with alternate names
  const nameAliases: Record<string, string> = {
    'CANTHARIS VESICATORIA': 'CANTHARIS',
    'HEPAR SULPHUR': 'HEPAR SULPHURIS CALCAREUM',
    'KALIUM BICHROMICUM': 'KALI BICHROMICUM',
    'KALIUM CARBONICUM': 'KALI CARBONICUM',
    'MAGNESIUM PHOSPHORICUM': 'MAGNESIA PHOSPHORICA',
    'PULSATILLA PRATENSIS': 'PULSATILLA',
  };

  // Ensure we have the "Allen's Keynotes" book for Allen entries
  const allenAuthorId = ensureAuthor(db, 'Henry C. Allen', 1909, 1);
  const allenBookId = ensureBook(
    db,
    "Allen's Keynotes of Leading Remedies",
    allenAuthorId,
    'Allen',
    'materia_medica',
  );

  const sectionFieldMap: Record<string, string> = {
    mind_symptoms: 'Mind',
    head_symptoms: 'Head',
    respiratory_symptoms: 'Respiratory',
    gi_symptoms: 'Stomach / GI',
    urinary_symptoms: 'Urogenital',
    musculoskeletal_symptoms: 'Musculoskeletal',
    skin_symptoms: 'Skin',
    sleep_symptoms: 'Sleep',
    fever_symptoms: 'Fever',
  };

  const insertEntry = db.prepare(
    'INSERT INTO mm_entries (book_id, remedy_id, content, sort_order) VALUES (?, ?, ?, ?)',
  );
  const insertSection = db.prepare(
    'INSERT INTO mm_sections (entry_id, section_name, content, sort_order) VALUES (?, ?, ?, ?)',
  );
  const insertFTS = db.prepare(
    'INSERT INTO mm_entries_fts (rowid, content) VALUES (?, ?)',
  );

  // Also prepare keynote insertion for enrichment
  const insertKeynote = db.prepare(
    'INSERT INTO keynotes (remedy_id, source_book_id, keynote_text, category, sort_order) VALUES (?, ?, ?, ?, ?)',
  );
  const insertKeynotesFTS = db.prepare(
    'INSERT INTO keynotes_fts (rowid, keynote_text) VALUES (?, ?)',
  );
  const existingKeynoteRemedies = new Set<number>();
  const keynoteRows = db
    .prepare('SELECT DISTINCT remedy_id FROM keynotes')
    .all() as { remedy_id: number }[];
  for (const r of keynoteRows) existingKeynoteRemedies.add(r.remedy_id);

  let newEntries = 0;
  let newSections = 0;
  let newKeynotes = 0;
  let newRemedies = 0;

  const insertRemedy = db.prepare(
    'INSERT OR IGNORE INTO remedies (abbr, name, common_name, kingdom, family, miasm) VALUES (?, ?, ?, ?, ?, ?)',
  );

  const importAll = db.transaction(() => {
    let sortOrder = 2000; // Start after existing entries

    for (const entry of data.entries) {
      const url = entry.source?.url || '';

      // Determine which book this belongs to
      let bookId: number | null = null;
      if (url.includes('boericmm')) bookId = 1; // Boericke
      else if (url.includes('clarke')) bookId = 2; // Clarke
      else if (url === 'allen_keynotes') bookId = allenBookId;
      else continue; // Skip reckeweg product pages (no useful MM data)

      // Resolve remedy
      let remedy = findRemedy(lookup, entry.name);

      // Try alias
      if (!remedy) {
        const aliasName = nameAliases[normalizeName(entry.name)];
        if (aliasName) {
          remedy = findRemedy(lookup, aliasName);
        }
      }

      // If still not found and this is an Allen entry, insert as new remedy
      if (!remedy && bookId === allenBookId) {
        const name = entry.name.trim().replace(/\.$/, '');
        const abbr = name.substring(0, 8).replace(/\s/g, '-') + '.';
        const commonNames = entry.common_names?.join(', ') || null;
        const kingdom = entry.kingdom !== 'Unknown' ? entry.kingdom : null;
        const family = entry.family !== 'Unknown' ? entry.family : null;
        const miasm = entry.miasm !== 'Unknown' ? entry.miasm : null;

        insertRemedy.run(abbr, name, commonNames, kingdom, family, miasm);
        const row = db.prepare('SELECT id, abbr, name FROM remedies WHERE name = ?').get(name) as any;
        if (row) {
          remedy = { id: row.id, abbr: row.abbr, name: row.name };
          lookup.byNameNorm.set(normalizeName(name), remedy);
          newRemedies++;
        }
      }

      if (!remedy) continue;

      // Check if entry already exists for this book + remedy
      const key = `${bookId}-${remedy.id}`;
      if (existingEntries.has(key)) {
        // Entry exists — skip mm_entry but we can still add keynotes
      } else {
        // Build sections from structured fields
        const sections: { name: string; content: string }[] = [];

        // Key symptoms as a section
        if (entry.key_symptoms?.length) {
          sections.push({
            name: 'Key Symptoms',
            content: entry.key_symptoms.join('\n\n'),
          });
        }

        // Guiding symptoms
        if (entry.guiding_symptoms?.length) {
          const guidingText = entry.guiding_symptoms.join('\n\n');
          // Only add if different from key_symptoms
          const keyText = entry.key_symptoms?.join('\n\n') || '';
          if (guidingText !== keyText) {
            sections.push({
              name: 'Guiding Symptoms',
              content: guidingText,
            });
          }
        }

        // Structured symptom sections
        for (const [field, sectionName] of Object.entries(sectionFieldMap)) {
          const symptoms = entry[field];
          if (symptoms?.length) {
            sections.push({
              name: sectionName,
              content: symptoms.join('\n\n'),
            });
          }
        }

        // Modalities
        const worse = entry.modalities?.worse;
        const better = entry.modalities?.better;
        if (worse?.length || better?.length) {
          const parts: string[] = [];
          if (worse?.length) parts.push(`Worse: ${worse.join('; ')}`);
          if (better?.length) parts.push(`Better: ${better.join('; ')}`);
          sections.push({ name: 'Modalities', content: parts.join('\n') });
        }

        if (sections.length > 0) {
          sortOrder++;
          const fullContent = sections.map((s) => `${s.name}: ${s.content}`).join('\n\n');

          const result = insertEntry.run(bookId, remedy.id, fullContent, sortOrder);
          const entryId = result.lastInsertRowid;
          insertFTS.run(entryId, fullContent);

          let secOrder = 0;
          for (const sec of sections) {
            secOrder++;
            insertSection.run(entryId, sec.name, sec.content, secOrder);
            newSections++;
          }

          existingEntries.add(key);
          newEntries++;
        }
      }

      // Add keynotes from key_symptoms for remedies that don't have keynotes yet
      if (entry.key_symptoms?.length && !existingKeynoteRemedies.has(remedy.id)) {
        let keyOrder = 0;
        for (const ks of entry.key_symptoms) {
          if (ks.trim()) {
            keyOrder++;
            const result = insertKeynote.run(
              remedy.id,
              bookId,
              ks.trim(),
              'key_symptom',
              keyOrder,
            );
            insertKeynotesFTS.run(result.lastInsertRowid, ks.trim());
            newKeynotes++;
          }
        }
        existingKeynoteRemedies.add(remedy.id);
      }
    }
  });

  importAll();

  console.log(
    `[mm] Added ${newEntries} new MM entries, ${newSections} sections, ${newKeynotes} keynotes, ${newRemedies} new remedies`,
  );

  // Show totals
  const totalEntries = (
    db.prepare('SELECT COUNT(*) as c FROM mm_entries').get() as any
  ).c;
  const totalSections = (
    db.prepare('SELECT COUNT(*) as c FROM mm_sections').get() as any
  ).c;
  const totalKeynotes = (
    db.prepare('SELECT COUNT(*) as c FROM keynotes').get() as any
  ).c;
  console.log(
    `[mm] Totals: ${totalEntries} mm_entries, ${totalSections} mm_sections, ${totalKeynotes} keynotes`,
  );
}

// ============================================================
// RELATIONSHIPS importer
// ============================================================

function importRelationships(db: any, lookup: RemedyLookup) {
  const data = loadJSON('relationships.json');
  if (!data) return;

  console.log(
    `\n[rel] Processing ${data.total_remedies} relationship entries (${data.total_resolved} resolved)...`,
  );

  // Clear existing relationships and re-import all
  db.prepare('DELETE FROM remedy_relationships').run();

  const insertRel = db.prepare(
    'INSERT INTO remedy_relationships (remedy_id, related_id, relationship, source, notes) VALUES (?, ?, ?, ?, ?)',
  );

  // Map JSON relationship types to DB types
  const typeMap: Record<string, string> = {
    complementary: 'complementary',
    antidoted_by: 'antidoted_by',
    follows_well: 'follows_well',
    inimical: 'inimical',
    compare: 'compare',
    incompatible: 'incompatible',
    antidotes: 'antidotes',
  };

  let inserted = 0;
  let skippedNoSource = 0;
  let skippedNoTarget = 0;

  // Track duplicates
  const seen = new Set<string>();

  const importAll = db.transaction(() => {
    for (const entry of data.entries) {
      // Find source remedy
      const sourceRemedy = findRemedy(lookup, entry.remedy_name);
      if (!sourceRemedy) {
        skippedNoSource++;
        continue;
      }

      for (const [relType, targets] of Object.entries(entry.relationships)) {
        if (!Array.isArray(targets)) continue;
        const dbType = typeMap[relType];
        if (!dbType) continue;

        for (const target of targets) {
          if (typeof target !== 'object' || !target.resolved_name) continue;

          // Skip targets that are clearly product descriptions, not remedy names
          if (target.resolved_name.length > 80) continue;

          const targetRemedy = findRemedy(lookup, target.resolved_name);
          if (!targetRemedy) {
            skippedNoTarget++;
            continue;
          }

          // Skip self-relationships
          if (sourceRemedy.id === targetRemedy.id) continue;

          // Deduplicate
          const dedupKey = `${sourceRemedy.id}-${targetRemedy.id}-${dbType}`;
          if (seen.has(dedupKey)) continue;
          seen.add(dedupKey);

          const source = entry.source_file || 'json_import';
          const notes = target.original
            ? `original: ${target.original.substring(0, 200)}`
            : null;

          insertRel.run(sourceRemedy.id, targetRemedy.id, dbType, source, notes);
          inserted++;
        }
      }
    }
  });

  importAll();

  console.log(
    `[rel] Inserted ${inserted} relationships (skipped: ${skippedNoSource} no source, ${skippedNoTarget} no target)`,
  );
}

// ============================================================
// RECKEWEG importer (update with richer data)
// ============================================================

function importReckeweg(db: any, lookup: RemedyLookup) {
  const data = loadJSON('reckeweg_remedies.json');
  if (!data) return;

  console.log(`\n[reck] Processing ${data.total} Reckeweg remedies...`);

  // Update existing records with richer data from JSON
  const updateRemedy = db.prepare(`
    UPDATE reckeweg_remedies SET
      indication = ?,
      composition = ?,
      dosage = ?,
      side_effects = ?
    WHERE code = ?
  `);

  // Also clear and re-insert ingredients for better data
  const deleteIngredients = db.prepare(
    'DELETE FROM reckeweg_ingredients WHERE reckeweg_id = ?',
  );
  const insertIngredient = db.prepare(
    'INSERT INTO reckeweg_ingredients (reckeweg_id, remedy_id, ingredient_name, potency, sort_order) VALUES (?, ?, ?, ?, ?)',
  );
  const getReckewegId = db.prepare(
    'SELECT id FROM reckeweg_remedies WHERE code = ?',
  );

  let updated = 0;
  let newIngredients = 0;

  const importAll = db.transaction(() => {
    for (const remedy of data.remedies) {
      const code = remedy.number; // e.g., "R1"
      const indication = Array.isArray(remedy.indications)
        ? remedy.indications.join(', ')
        : remedy.indications || '';
      const composition = Array.isArray(remedy.composition)
        ? remedy.composition.join(', ')
        : remedy.composition || '';
      const dosage = remedy.dosage || '';
      const sideEffects = remedy.side_effects || '';

      const result = updateRemedy.run(indication, composition, dosage, sideEffects, code);
      if (result.changes > 0) {
        updated++;
      }

      // Re-insert ingredients from the detailed list
      const reckRow = getReckewegId.get(code) as any;
      if (reckRow && remedy.ingredients_detail?.length) {
        deleteIngredients.run(reckRow.id);

        let sortOrder = 0;
        for (const ing of remedy.ingredients_detail) {
          sortOrder++;
          // Parse "name potency" format, e.g., "Apis mellifica D4"
          const parts = ing.match(/^(.+?)\s+(D\d+|C\d+|\dX|Q|\d+CH)$/i);
          let name = ing;
          let potency: string | null = null;

          if (parts) {
            name = parts[1].trim();
            potency = parts[2].trim();
          }

          // Try to match ingredient to a remedy in our DB
          const matchedRemedy = findRemedy(lookup, name);

          insertIngredient.run(
            reckRow.id,
            matchedRemedy?.id || null,
            name,
            potency,
            sortOrder,
          );
          newIngredients++;
        }
      }
    }
  });

  importAll();

  console.log(
    `[reck] Updated ${updated} remedies, inserted ${newIngredients} ingredients`,
  );
}

// ============================================================
// CLINICAL TIPS importer (enrich with structured data)
// ============================================================

function importClinicalTips(db: any, lookup: RemedyLookup) {
  const data = loadJSON('clinical_tips.json');
  if (!data) return;

  console.log(`\n[tips] Processing ${data.total_tips} clinical tips...`);

  // Clear and re-import with richer data
  db.prepare('DELETE FROM clinical_tips').run();

  const insertTip = db.prepare(
    'INSERT INTO clinical_tips (remedy_id, condition, tip_text, source, sort_order) VALUES (?, ?, ?, ?, ?)',
  );

  let inserted = 0;
  let skipped = 0;

  const importAll = db.transaction(() => {
    let globalSort = 0;

    for (const tip of data.tips) {
      const remedy = findRemedy(lookup, tip.remedy);
      if (!remedy) {
        skipped++;
        continue;
      }

      // Build rich tip text from available fields
      const parts: string[] = [];

      if (tip.key_symptoms?.length) {
        parts.push(tip.key_symptoms.join('\n'));
      }

      if (tip.modalities?.worse?.length) {
        parts.push(`Worse: ${tip.modalities.worse.join('; ')}`);
      }
      if (tip.modalities?.better?.length) {
        parts.push(`Better: ${tip.modalities.better.join('; ')}`);
      }

      if (tip.mind_symptoms?.length) {
        parts.push(`Mind: ${tip.mind_symptoms.join('; ')}`);
      }

      if (tip.complementary?.length) {
        parts.push(`Complementary: ${tip.complementary.join(', ')}`);
      }

      const tipText = parts.join('\n\n');
      if (!tipText.trim()) {
        skipped++;
        continue;
      }

      globalSort++;
      const source = tip.source || 'boericke';

      // Use remedy name as the "condition" since json doesn't have specific conditions
      // but the tip essentially covers key clinical indications for that remedy
      insertTip.run(remedy.id, remedy.name, tipText, source, globalSort);
      inserted++;
    }
  });

  importAll();

  console.log(
    `[tips] Inserted ${inserted} clinical tips (skipped ${skipped})`,
  );
}

// ============================================================
// Helper: ensure author exists
// ============================================================

function ensureAuthor(
  db: any,
  name: string,
  deathYear: number,
  isPublicDomain: number,
): number {
  db.prepare(
    'INSERT OR IGNORE INTO authors (name, death_year, is_public_domain) VALUES (?, ?, ?)',
  ).run(name, deathYear, isPublicDomain);
  return (db.prepare('SELECT id FROM authors WHERE name = ?').get(name) as any)
    .id;
}

function ensureBook(
  db: any,
  title: string,
  authorId: number,
  abbrev: string,
  category: string,
): number {
  db.prepare(
    'INSERT OR IGNORE INTO mm_books (title, author_id, abbreviation, category, is_public_domain) VALUES (?, ?, ?, ?, ?)',
  ).run(title, authorId, abbrev, category, 1);
  return (
    db
      .prepare('SELECT id FROM mm_books WHERE abbreviation = ?')
      .get(abbrev) as any
  ).id;
}

// ============================================================
// MAIN
// ============================================================

function main() {
  console.log('=== HomeoStudy JSON Data Importer ===\n');

  if (!fs.existsSync(DB_PATH)) {
    console.error(`[error] reference.db not found at ${DB_PATH}`);
    console.error('Run build-reference-db.ts first to create the base schema.');
    process.exit(1);
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  try {
    const lookup = buildRemedyLookup(db);
    console.log(`[init] Loaded ${lookup.byNameNorm.size} remedies from DB`);

    // Import in order of dependency
    importMateriaMedica(db, lookup);
    importRelationships(db, lookup);
    importReckeweg(db, lookup);
    importClinicalTips(db, lookup);

    // Final stats
    console.log('\n=== Final Database Stats ===');
    const tables = [
      'remedies',
      'mm_entries',
      'mm_sections',
      'mm_books',
      'keynotes',
      'clinical_tips',
      'remedy_relationships',
      'reckeweg_remedies',
      'reckeweg_ingredients',
      'rep_chapters',
      'rep_rubrics',
      'rep_rubric_remedies',
      'tissue_salts',
      'bach_flowers',
    ];
    for (const t of tables) {
      const count = (
        db.prepare(`SELECT COUNT(*) as c FROM ${t}`).get() as any
      ).c;
      console.log(`  ${t}: ${count}`);
    }

    // Update metadata
    const now = new Date().toISOString();
    db.prepare(
      'INSERT OR REPLACE INTO db_metadata (key, value) VALUES (?, ?)',
    ).run('last_json_import', now);

    // Optimize
    db.exec('ANALYZE;');
    console.log(`\n[done] Import complete at ${now}`);
  } finally {
    db.close();
  }
}

main();
