/**
 * Repertory database query functions.
 * All queries use parameterized statements per project conventions.
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import type {
  Repertory,
  RepChapter,
  RepRubric,
  RepRubricRemedy,
  Remedy,
} from '../types';

// ============================================================
// Repertories
// ============================================================

export async function getRepertories(
  db: SQLiteDatabase
): Promise<Repertory[]> {
  return db.getAllAsync<Repertory>(
    'SELECT * FROM repertories ORDER BY title'
  );
}

export async function getRepertoryById(
  db: SQLiteDatabase,
  id: number
): Promise<Repertory | null> {
  return db.getFirstAsync<Repertory>(
    'SELECT * FROM repertories WHERE id = ?',
    [id]
  );
}

// ============================================================
// Chapters
// ============================================================

export async function getChapters(
  db: SQLiteDatabase,
  repertoryId: number
): Promise<RepChapter[]> {
  return db.getAllAsync<RepChapter>(
    'SELECT * FROM rep_chapters WHERE repertory_id = ? ORDER BY sort_order',
    [repertoryId]
  );
}

export async function getChapterById(
  db: SQLiteDatabase,
  id: number
): Promise<RepChapter | null> {
  return db.getFirstAsync<RepChapter>(
    'SELECT * FROM rep_chapters WHERE id = ?',
    [id]
  );
}

// ============================================================
// Rubrics
// ============================================================

/** Get top-level rubrics in a chapter (parent_id IS NULL) */
export async function getTopRubrics(
  db: SQLiteDatabase,
  chapterId: number
): Promise<RepRubric[]> {
  return db.getAllAsync<RepRubric>(
    'SELECT * FROM rep_rubrics WHERE chapter_id = ? AND parent_id IS NULL ORDER BY sort_order',
    [chapterId]
  );
}

/** Get child rubrics of a parent rubric */
export async function getChildRubrics(
  db: SQLiteDatabase,
  parentId: number
): Promise<RepRubric[]> {
  return db.getAllAsync<RepRubric>(
    'SELECT * FROM rep_rubrics WHERE parent_id = ? ORDER BY sort_order',
    [parentId]
  );
}

/** Get a single rubric by ID */
export async function getRubricById(
  db: SQLiteDatabase,
  id: number
): Promise<RepRubric | null> {
  return db.getFirstAsync<RepRubric>(
    'SELECT * FROM rep_rubrics WHERE id = ?',
    [id]
  );
}

/** Check if a rubric has children */
export async function hasChildren(
  db: SQLiteDatabase,
  rubricId: number
): Promise<boolean> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM rep_rubrics WHERE parent_id = ?',
    [rubricId]
  );
  return (result?.count ?? 0) > 0;
}

/** Get rubric count for a chapter */
export async function getChapterRubricCount(
  db: SQLiteDatabase,
  chapterId: number
): Promise<number> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM rep_rubrics WHERE chapter_id = ?',
    [chapterId]
  );
  return result?.count ?? 0;
}

// ============================================================
// Rubric Remedies (graded)
// ============================================================

export interface RubricRemedyWithInfo extends RepRubricRemedy {
  remedy_abbr: string;
  remedy_name: string;
  remedy_kingdom: string | null;
}

/** Get all remedies for a rubric, sorted by grade descending then name */
export async function getRubricRemedies(
  db: SQLiteDatabase,
  rubricId: number
): Promise<RubricRemedyWithInfo[]> {
  return db.getAllAsync<RubricRemedyWithInfo>(
    `SELECT rr.*, r.abbr as remedy_abbr, r.name as remedy_name, r.kingdom as remedy_kingdom
     FROM rep_rubric_remedies rr
     JOIN remedies r ON r.id = rr.remedy_id
     WHERE rr.rubric_id = ?
     ORDER BY rr.grade DESC, r.abbr`,
    [rubricId]
  );
}

/** Get remedy count for a rubric */
export async function getRubricRemedyCount(
  db: SQLiteDatabase,
  rubricId: number
): Promise<number> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM rep_rubric_remedies WHERE rubric_id = ?',
    [rubricId]
  );
  return result?.count ?? 0;
}

// ============================================================
// Bulk Rubric Remedies (for repertorization scoring)
// ============================================================

export interface RubricRemedyForScoring {
  rubricId: number;
  remedyId: number;
  remedyAbbr: string;
  grade: number;
}

/**
 * Fetch remedy grades for multiple rubric IDs in a single query.
 * Used by the repertorization engine to score remedies across all rubrics.
 */
export async function getRubricRemediesForIds(
  db: SQLiteDatabase,
  rubricIds: number[]
): Promise<RubricRemedyForScoring[]> {
  if (!rubricIds.length) return [];
  const placeholders = rubricIds.map(() => '?').join(',');
  return db.getAllAsync<RubricRemedyForScoring>(
    `SELECT rr.rubric_id as rubricId, rr.remedy_id as remedyId,
            r.abbr as remedyAbbr, rr.grade
     FROM rep_rubric_remedies rr
     JOIN remedies r ON r.id = rr.remedy_id
     WHERE rr.rubric_id IN (${placeholders})`,
    rubricIds
  );
}

// ============================================================
// FTS5 Search
// ============================================================

export interface RubricSearchResult extends RepRubric {
  chapter_name: string;
  rank: number;
}

/** Search rubrics via FTS5 */
export async function searchRubrics(
  db: SQLiteDatabase,
  query: string,
  limit: number = 50
): Promise<RubricSearchResult[]> {
  if (!query || query.length < 2) return [];

  // Sanitize: remove FTS special characters to prevent syntax errors
  const sanitized = query.replace(/[*"():^~{}\[\]]/g, '').trim();
  if (!sanitized) return [];

  // Append * for prefix matching
  const ftsQuery = sanitized
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => `${w}*`)
    .join(' ');

  return db.getAllAsync<RubricSearchResult>(
    `SELECT r.*, c.name as chapter_name, rank
     FROM rep_rubrics_fts fts
     JOIN rep_rubrics r ON r.id = fts.rowid
     JOIN rep_chapters c ON c.id = r.chapter_id
     WHERE rep_rubrics_fts MATCH ?
     ORDER BY rank
     LIMIT ?`,
    [ftsQuery, limit]
  );
}
