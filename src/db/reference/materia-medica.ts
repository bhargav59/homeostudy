import type { SQLiteDatabase } from 'expo-sqlite';
import type { MMBook, MMEntry, MMSection } from '../types';

/**
 * Get all MM books.
 */
export async function getMMBooks(db: SQLiteDatabase): Promise<MMBook[]> {
  return db.getAllAsync<MMBook>(
    'SELECT * FROM mm_books ORDER BY title ASC'
  );
}

/**
 * Get a single MM book by ID.
 */
export async function getMMBookById(
  db: SQLiteDatabase,
  id: number
): Promise<MMBook | null> {
  return db.getFirstAsync<MMBook>(
    'SELECT * FROM mm_books WHERE id = ?',
    [id]
  );
}

/**
 * Get the MM entry for a specific remedy in a specific book.
 */
export async function getMMEntry(
  db: SQLiteDatabase,
  bookId: number,
  remedyId: number
): Promise<MMEntry | null> {
  return db.getFirstAsync<MMEntry>(
    'SELECT * FROM mm_entries WHERE book_id = ? AND remedy_id = ?',
    [bookId, remedyId]
  );
}

/**
 * Get all MM entries for a specific remedy (across all books).
 */
export async function getMMEntriesForRemedy(
  db: SQLiteDatabase,
  remedyId: number
): Promise<(MMEntry & { book_title: string })[]> {
  return db.getAllAsync<MMEntry & { book_title: string }>(
    `SELECT e.*, b.title as book_title
     FROM mm_entries e
     JOIN mm_books b ON b.id = e.book_id
     WHERE e.remedy_id = ?
     ORDER BY e.sort_order ASC`,
    [remedyId]
  );
}

/**
 * Get all sections for a MM entry, ordered by sort_order.
 */
export async function getMMSections(
  db: SQLiteDatabase,
  entryId: number
): Promise<MMSection[]> {
  return db.getAllAsync<MMSection>(
    'SELECT * FROM mm_sections WHERE entry_id = ? ORDER BY sort_order ASC',
    [entryId]
  );
}

/**
 * Get all sections for a remedy in a specific book.
 * Convenience function combining getMMEntry + getMMSections.
 */
export async function getRemedySections(
  db: SQLiteDatabase,
  bookId: number,
  remedyId: number
): Promise<MMSection[]> {
  return db.getAllAsync<MMSection>(
    `SELECT s.* FROM mm_sections s
     JOIN mm_entries e ON e.id = s.entry_id
     WHERE e.book_id = ? AND e.remedy_id = ?
     ORDER BY s.sort_order ASC`,
    [bookId, remedyId]
  );
}

/**
 * Full-text search across MM entries using FTS5.
 * Returns matching entries with remedy name and book title.
 */
export async function searchMMEntries(
  db: SQLiteDatabase,
  query: string,
  limit: number = 50,
  offset: number = 0
): Promise<
  (MMEntry & {
    remedy_name: string;
    remedy_abbr: string;
    book_title: string;
    rank: number;
  })[]
> {
  return db.getAllAsync(
    `SELECT e.*, r.name as remedy_name, r.abbr as remedy_abbr,
            b.title as book_title, fts.rank
     FROM mm_entries_fts fts
     JOIN mm_entries e ON e.id = fts.rowid
     JOIN remedies r ON r.id = e.remedy_id
     JOIN mm_books b ON b.id = e.book_id
     WHERE mm_entries_fts MATCH ?
     ORDER BY fts.rank
     LIMIT ? OFFSET ?`,
    [query, limit, offset]
  );
}

/**
 * Get keynotes for a specific remedy, ordered by sort_order.
 */
export async function getKeynotesForRemedy(
  db: SQLiteDatabase,
  remedyId: number
): Promise<import('../types').Keynote[]> {
  return db.getAllAsync(
    'SELECT * FROM keynotes WHERE remedy_id = ? ORDER BY sort_order ASC',
    [remedyId]
  );
}

/**
 * Get keynotes with remedy name, paginated.
 */
export async function getAllKeynotes(
  db: SQLiteDatabase,
  limit: number = 100,
  offset: number = 0
): Promise<(import('../types').Keynote & { remedy_name: string; remedy_abbr: string })[]> {
  return db.getAllAsync(
    `SELECT k.*, r.name as remedy_name, r.abbr as remedy_abbr
     FROM keynotes k
     JOIN remedies r ON r.id = k.remedy_id
     ORDER BY r.name ASC, k.sort_order ASC
     LIMIT ? OFFSET ?`,
    [limit, offset]
  );
}

/**
 * Search keynotes using FTS5.
 */
export async function searchKeynotes(
  db: SQLiteDatabase,
  query: string,
  limit: number = 50
): Promise<(import('../types').Keynote & { remedy_name: string; remedy_abbr: string; rank: number })[]> {
  return db.getAllAsync(
    `SELECT k.*, r.name as remedy_name, r.abbr as remedy_abbr, fts.rank
     FROM keynotes_fts fts
     JOIN keynotes k ON k.id = fts.rowid
     JOIN remedies r ON r.id = k.remedy_id
     WHERE keynotes_fts MATCH ?
     ORDER BY fts.rank
     LIMIT ?`,
    [query, limit]
  );
}

/**
 * Get list of remedies that have entries in a specific book.
 */
export async function getRemediesInBook(
  db: SQLiteDatabase,
  bookId: number
): Promise<{ id: number; abbr: string; name: string; common_name: string | null }[]> {
  return db.getAllAsync(
    `SELECT r.id, r.abbr, r.name, r.common_name
     FROM remedies r
     JOIN mm_entries e ON e.remedy_id = r.id
     WHERE e.book_id = ?
     ORDER BY r.name ASC`,
    [bookId]
  );
}
