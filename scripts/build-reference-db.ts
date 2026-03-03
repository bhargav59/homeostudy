/**
 * Build script for creating reference.db
 *
 * Usage: npx ts-node scripts/build-reference-db.ts
 *
 * This script creates the reference SQLite database with all schema tables,
 * indexes, and FTS5 virtual tables. Data is inserted by individual parsers.
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(__dirname, '..', 'assets', 'databases', 'reference.db');

function ensureDir(filePath: string) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createSchema(db: Database.Database) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    -- ============================================================
    -- AUTHORS
    -- ============================================================
    CREATE TABLE IF NOT EXISTS authors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      death_year INTEGER,
      is_public_domain INTEGER DEFAULT 1
    );

    -- ============================================================
    -- REMEDIES (master list)
    -- ============================================================
    CREATE TABLE IF NOT EXISTS remedies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      abbr TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      common_name TEXT,
      kingdom TEXT,
      family TEXT,
      miasm TEXT,
      source TEXT
    );

    -- ============================================================
    -- MATERIA MEDICA
    -- ============================================================
    CREATE TABLE IF NOT EXISTS mm_books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author_id INTEGER REFERENCES authors(id),
      abbreviation TEXT,
      category TEXT,
      volume INTEGER,
      is_public_domain INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS mm_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL REFERENCES mm_books(id),
      remedy_id INTEGER NOT NULL REFERENCES remedies(id),
      content TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_mm_entries_remedy ON mm_entries(remedy_id);
    CREATE INDEX IF NOT EXISTS idx_mm_entries_book ON mm_entries(book_id);
    CREATE INDEX IF NOT EXISTS idx_mm_entries_book_remedy ON mm_entries(book_id, remedy_id);

    CREATE TABLE IF NOT EXISTS mm_sections (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_id INTEGER NOT NULL REFERENCES mm_entries(id),
      section_name TEXT NOT NULL,
      content TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_mm_sections_entry ON mm_sections(entry_id);

    -- ============================================================
    -- REPERTORY
    -- ============================================================
    CREATE TABLE IF NOT EXISTS repertories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author_id INTEGER REFERENCES authors(id),
      abbreviation TEXT,
      is_public_domain INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS rep_chapters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repertory_id INTEGER NOT NULL REFERENCES repertories(id),
      name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_rep_chapters_repertory ON rep_chapters(repertory_id);

    CREATE TABLE IF NOT EXISTS rep_rubrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      repertory_id INTEGER NOT NULL REFERENCES repertories(id),
      chapter_id INTEGER NOT NULL REFERENCES rep_chapters(id),
      parent_id INTEGER REFERENCES rep_rubrics(id),
      name TEXT NOT NULL,
      full_path TEXT NOT NULL,
      depth INTEGER DEFAULT 0,
      remedy_count INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_rep_rubrics_repertory ON rep_rubrics(repertory_id);
    CREATE INDEX IF NOT EXISTS idx_rep_rubrics_chapter ON rep_rubrics(chapter_id);
    CREATE INDEX IF NOT EXISTS idx_rep_rubrics_parent ON rep_rubrics(parent_id);
    CREATE INDEX IF NOT EXISTS idx_rep_rubrics_path ON rep_rubrics(full_path);

    CREATE TABLE IF NOT EXISTS rep_rubric_remedies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rubric_id INTEGER NOT NULL REFERENCES rep_rubrics(id),
      remedy_id INTEGER NOT NULL REFERENCES remedies(id),
      grade INTEGER NOT NULL DEFAULT 1,
      is_verified INTEGER DEFAULT 0,
      author_note TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_rrr_rubric ON rep_rubric_remedies(rubric_id);
    CREATE INDEX IF NOT EXISTS idx_rrr_remedy ON rep_rubric_remedies(remedy_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_rrr_rubric_remedy ON rep_rubric_remedies(rubric_id, remedy_id);

    -- ============================================================
    -- KEYNOTES
    -- ============================================================
    CREATE TABLE IF NOT EXISTS keynotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      remedy_id INTEGER NOT NULL REFERENCES remedies(id),
      source_book_id INTEGER REFERENCES mm_books(id),
      keynote_text TEXT NOT NULL,
      category TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_keynotes_remedy ON keynotes(remedy_id);

    -- ============================================================
    -- CLINICAL TIPS
    -- ============================================================
    CREATE TABLE IF NOT EXISTS clinical_tips (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      remedy_id INTEGER REFERENCES remedies(id),
      condition TEXT,
      tip_text TEXT NOT NULL,
      source TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_clinical_tips_remedy ON clinical_tips(remedy_id);

    -- ============================================================
    -- REMEDY RELATIONSHIPS
    -- ============================================================
    CREATE TABLE IF NOT EXISTS remedy_relationships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      remedy_id INTEGER NOT NULL REFERENCES remedies(id),
      related_id INTEGER NOT NULL REFERENCES remedies(id),
      relationship TEXT NOT NULL,
      source TEXT,
      notes TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_rr_remedy ON remedy_relationships(remedy_id);
    CREATE INDEX IF NOT EXISTS idx_rr_related ON remedy_relationships(related_id);
    CREATE INDEX IF NOT EXISTS idx_rr_type ON remedy_relationships(relationship);

    -- ============================================================
    -- RECKEWEG R1-R99
    -- ============================================================
    CREATE TABLE IF NOT EXISTS reckeweg_remedies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      indication TEXT NOT NULL,
      description TEXT,
      composition TEXT NOT NULL,
      dosage TEXT,
      contraindications TEXT,
      side_effects TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS reckeweg_ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reckeweg_id INTEGER NOT NULL REFERENCES reckeweg_remedies(id),
      remedy_id INTEGER REFERENCES remedies(id),
      ingredient_name TEXT NOT NULL,
      potency TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE INDEX IF NOT EXISTS idx_ri_reckeweg ON reckeweg_ingredients(reckeweg_id);

    -- ============================================================
    -- TISSUE SALTS
    -- ============================================================
    CREATE TABLE IF NOT EXISTS tissue_salts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number INTEGER NOT NULL,
      abbr TEXT NOT NULL,
      name TEXT NOT NULL,
      common_name TEXT,
      remedy_id INTEGER REFERENCES remedies(id),
      description TEXT,
      indications TEXT,
      modalities TEXT,
      tissue_affinity TEXT
    );

    -- ============================================================
    -- BACH FLOWERS
    -- ============================================================
    CREATE TABLE IF NOT EXISTS bach_flowers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number INTEGER,
      name TEXT NOT NULL,
      latin_name TEXT,
      group_name TEXT,
      description TEXT NOT NULL,
      positive_state TEXT,
      indications TEXT
    );

    -- ============================================================
    -- METADATA
    -- ============================================================
    CREATE TABLE IF NOT EXISTS db_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  console.log('[schema] Core tables created.');
}

function createFTSTables(db: Database.Database) {
  db.exec(`
    -- FTS5 for materia medica full-text search
    CREATE VIRTUAL TABLE IF NOT EXISTS mm_entries_fts USING fts5(
      content,
      content=mm_entries,
      content_rowid=id,
      tokenize='porter unicode61'
    );

    -- FTS5 for rubric search
    CREATE VIRTUAL TABLE IF NOT EXISTS rep_rubrics_fts USING fts5(
      name,
      full_path,
      content=rep_rubrics,
      content_rowid=id,
      tokenize='porter unicode61'
    );

    -- FTS5 for keynote search
    CREATE VIRTUAL TABLE IF NOT EXISTS keynotes_fts USING fts5(
      keynote_text,
      content=keynotes,
      content_rowid=id,
      tokenize='porter unicode61'
    );
  `);

  console.log('[schema] FTS5 tables created.');
}

function insertMetadata(db: Database.Database) {
  const now = new Date().toISOString();
  const stmt = db.prepare('INSERT OR REPLACE INTO db_metadata (key, value) VALUES (?, ?)');
  stmt.run('schema_version', '1');
  stmt.run('build_date', now);
  stmt.run('app_name', 'HomeoStudy');

  console.log(`[metadata] Schema version 1, built ${now}`);
}

function insertBoerickeData(db: Database.Database) {
  // Dynamically import the seed data
  let boerickeRemedies: any[];
  try {
    // Try to load the combined data
    const dataModule = require('./data/index');
    boerickeRemedies = dataModule.boerickeRemedies;
  } catch {
    console.log('[data] No Boericke seed data found, skipping...');
    return;
  }

  if (!boerickeRemedies || boerickeRemedies.length === 0) {
    console.log('[data] Boericke data array is empty, skipping...');
    return;
  }

  console.log(`[data] Inserting ${boerickeRemedies.length} Boericke remedies...`);

  // Insert Boericke as an author
  const insertAuthor = db.prepare(
    'INSERT OR IGNORE INTO authors (name, death_year, is_public_domain) VALUES (?, ?, ?)'
  );
  insertAuthor.run('William Boericke', 1929, 1);
  const authorId = (db.prepare('SELECT id FROM authors WHERE name = ?').get('William Boericke') as any).id;

  // Insert Boericke's MM as a book
  const insertBook = db.prepare(
    'INSERT OR IGNORE INTO mm_books (title, author_id, abbreviation, category, is_public_domain) VALUES (?, ?, ?, ?, ?)'
  );
  insertBook.run("Boericke's Materia Medica", authorId, 'Boer.', 'materia_medica', 1);
  const bookId = (db.prepare("SELECT id FROM mm_books WHERE abbreviation = 'Boer.'").get() as any).id;

  // Prepare statements
  const insertRemedy = db.prepare(
    'INSERT OR IGNORE INTO remedies (abbr, name, common_name, kingdom) VALUES (?, ?, ?, ?)'
  );
  const getRemedyId = db.prepare('SELECT id FROM remedies WHERE abbr = ?');
  const insertEntry = db.prepare(
    'INSERT INTO mm_entries (book_id, remedy_id, content, sort_order) VALUES (?, ?, ?, ?)'
  );
  const insertSection = db.prepare(
    'INSERT INTO mm_sections (entry_id, section_name, content, sort_order) VALUES (?, ?, ?, ?)'
  );
  const insertFTS = db.prepare(
    'INSERT INTO mm_entries_fts (rowid, content) VALUES (?, ?)'
  );

  const insertAll = db.transaction(() => {
    let sortOrder = 0;
    for (const remedy of boerickeRemedies) {
      sortOrder++;

      // Insert remedy
      insertRemedy.run(remedy.abbr, remedy.name, remedy.commonName, remedy.kingdom);
      const remedyRow = getRemedyId.get(remedy.abbr) as any;
      if (!remedyRow) continue;
      const remedyId = remedyRow.id;

      // Combine all section content for the full-text entry
      const fullContent = remedy.sections
        .map((s: any) => `${s.name}: ${s.content}`)
        .join('\n\n');

      // Insert MM entry
      const entryResult = insertEntry.run(bookId, remedyId, fullContent, sortOrder);
      const entryId = entryResult.lastInsertRowid;

      // Insert FTS entry
      insertFTS.run(entryId, fullContent);

      // Insert sections
      let sectionOrder = 0;
      for (const section of remedy.sections) {
        sectionOrder++;
        insertSection.run(entryId, section.name, section.content, sectionOrder);
      }
    }
  });

  insertAll();

  const remedyCount = (db.prepare('SELECT COUNT(*) as count FROM remedies').get() as any).count;
  const entryCount = (db.prepare('SELECT COUNT(*) as count FROM mm_entries').get() as any).count;
  const sectionCount = (db.prepare('SELECT COUNT(*) as count FROM mm_sections').get() as any).count;

  console.log(`[data] Inserted ${remedyCount} remedies, ${entryCount} MM entries, ${sectionCount} sections`);
}

function insertKentData(db: Database.Database) {
  let kentData: any;
  try {
    kentData = require('./data/kent-repertory-sample');
  } catch {
    console.log('[data] No Kent repertory seed data found, skipping...');
    return;
  }

  const chapters: any[] = kentData.kentChapters;
  if (!chapters || chapters.length === 0) {
    console.log('[data] Kent data array is empty, skipping...');
    return;
  }

  console.log(`[data] Inserting Kent's Repertory (${chapters.length} chapters)...`);

  // Insert Kent as an author
  const insertAuthor = db.prepare(
    'INSERT OR IGNORE INTO authors (name, death_year, is_public_domain) VALUES (?, ?, ?)'
  );
  insertAuthor.run('James Tyler Kent', 1916, 1);
  const authorId = (db.prepare('SELECT id FROM authors WHERE name = ?').get('James Tyler Kent') as any).id;

  // Insert Kent's Repertory
  const insertRepertory = db.prepare(
    'INSERT OR IGNORE INTO repertories (title, author_id, abbreviation, is_public_domain) VALUES (?, ?, ?, ?)'
  );
  insertRepertory.run("Kent's Repertory", authorId, 'Kent', 1);
  const repertoryId = (db.prepare("SELECT id FROM repertories WHERE abbreviation = 'Kent'").get() as any).id;

  // Prepare statements
  const insertChapter = db.prepare(
    'INSERT INTO rep_chapters (repertory_id, name, sort_order) VALUES (?, ?, ?)'
  );
  const insertRubric = db.prepare(
    'INSERT INTO rep_rubrics (repertory_id, chapter_id, parent_id, name, full_path, depth, remedy_count, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const getRemedyByAbbr = db.prepare('SELECT id FROM remedies WHERE abbr = ?');
  const insertRubricRemedy = db.prepare(
    'INSERT OR IGNORE INTO rep_rubric_remedies (rubric_id, remedy_id, grade) VALUES (?, ?, ?)'
  );
  const insertFTS = db.prepare(
    'INSERT INTO rep_rubrics_fts (rowid, name, full_path) VALUES (?, ?, ?)'
  );

  const insertAll = db.transaction(() => {
    let chapterOrder = 0;

    for (const chapter of chapters) {
      chapterOrder++;
      const chapterResult = insertChapter.run(repertoryId, chapter.name, chapterOrder);
      const chapterId = chapterResult.lastInsertRowid;

      let sortOrder = 0;

      function insertRubricTree(rubricData: any, parentId: number | null, depth: number) {
        sortOrder++;
        const remedyCount = rubricData.remedies ? rubricData.remedies.length : 0;
        const rubricResult = insertRubric.run(
          repertoryId, chapterId, parentId,
          rubricData.name, rubricData.full_path,
          depth, remedyCount, sortOrder
        );
        const rubricId = rubricResult.lastInsertRowid;

        // Insert FTS entry
        insertFTS.run(rubricId, rubricData.name, rubricData.full_path);

        // Insert remedy associations
        if (rubricData.remedies) {
          for (const rem of rubricData.remedies) {
            const remedyRow = getRemedyByAbbr.get(rem.abbr) as any;
            if (remedyRow) {
              insertRubricRemedy.run(rubricId, remedyRow.id, rem.grade);
            }
          }
        }

        // Recurse into children
        if (rubricData.children) {
          for (const child of rubricData.children) {
            insertRubricTree(child, rubricId as number, depth + 1);
          }
        }
      }

      for (const rubric of chapter.rubrics) {
        insertRubricTree(rubric, null, 0);
      }
    }
  });

  insertAll();

  const chapterCount = (db.prepare('SELECT COUNT(*) as count FROM rep_chapters').get() as any).count;
  const rubricCount = (db.prepare('SELECT COUNT(*) as count FROM rep_rubrics').get() as any).count;
  const rubricRemedyCount = (db.prepare('SELECT COUNT(*) as count FROM rep_rubric_remedies').get() as any).count;

  console.log(`[data] Inserted ${chapterCount} chapters, ${rubricCount} rubrics, ${rubricRemedyCount} rubric-remedy links`);
}

function main() {
  console.log('=== HomeoStudy Reference DB Builder ===\n');

  // Remove existing DB
  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('[cleanup] Removed existing reference.db');
  }

  ensureDir(DB_PATH);

  const db = new Database(DB_PATH);

  try {
    createSchema(db);
    createFTSTables(db);
    insertBoerickeData(db);
    insertKentData(db);
    insertMetadata(db);

    // Vacuum for optimal file size
    db.exec('VACUUM;');

    const stats = fs.statSync(DB_PATH);
    console.log(`\n[done] reference.db created at ${DB_PATH}`);
    console.log(`[done] Size: ${(stats.size / 1024).toFixed(1)} KB`);
  } finally {
    db.close();
  }
}

main();
