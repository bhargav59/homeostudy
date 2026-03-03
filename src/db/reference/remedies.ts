import type { SQLiteDatabase } from 'expo-sqlite';
import type { Remedy } from '../types';

/**
 * Get all remedies, ordered alphabetically by name.
 */
export async function getAllRemedies(db: SQLiteDatabase): Promise<Remedy[]> {
  return db.getAllAsync<Remedy>(
    'SELECT * FROM remedies ORDER BY name ASC'
  );
}

/**
 * Get a single remedy by ID.
 */
export async function getRemedyById(
  db: SQLiteDatabase,
  id: number
): Promise<Remedy | null> {
  return db.getFirstAsync<Remedy>(
    'SELECT * FROM remedies WHERE id = ?',
    [id]
  );
}

/**
 * Get a single remedy by abbreviation.
 */
export async function getRemedyByAbbr(
  db: SQLiteDatabase,
  abbr: string
): Promise<Remedy | null> {
  return db.getFirstAsync<Remedy>(
    'SELECT * FROM remedies WHERE abbr = ?',
    [abbr]
  );
}

/**
 * Search remedies by name or abbreviation (simple LIKE for autocomplete).
 */
export async function searchRemedies(
  db: SQLiteDatabase,
  query: string,
  limit: number = 50
): Promise<Remedy[]> {
  const pattern = `%${query}%`;
  return db.getAllAsync<Remedy>(
    `SELECT * FROM remedies
     WHERE name LIKE ? OR abbr LIKE ? OR common_name LIKE ?
     ORDER BY name ASC
     LIMIT ?`,
    [pattern, pattern, pattern, limit]
  );
}

/**
 * Get remedies grouped by first letter for A-Z index.
 */
export async function getRemedyLetters(
  db: SQLiteDatabase
): Promise<string[]> {
  const rows = await db.getAllAsync<{ letter: string }>(
    `SELECT DISTINCT UPPER(SUBSTR(name, 1, 1)) as letter
     FROM remedies
     ORDER BY letter ASC`
  );
  return rows.map((r) => r.letter);
}

/**
 * Get remedies starting with a specific letter.
 */
export async function getRemediesByLetter(
  db: SQLiteDatabase,
  letter: string
): Promise<Remedy[]> {
  return db.getAllAsync<Remedy>(
    `SELECT * FROM remedies
     WHERE name LIKE ?
     ORDER BY name ASC`,
    [`${letter}%`]
  );
}

/**
 * Get total remedy count.
 */
export async function getRemedyCount(
  db: SQLiteDatabase
): Promise<number> {
  const result = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM remedies'
  );
  return result?.count ?? 0;
}
