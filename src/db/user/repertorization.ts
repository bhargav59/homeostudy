/**
 * User DB queries for repertorization sessions and session rubrics.
 * These write to user.db (read-write database).
 */
import type { SQLiteDatabase } from 'expo-sqlite';
import type { RepertorizationSession, RepSessionRubric } from '../types';

// ============================================================
// Sessions CRUD
// ============================================================

export async function getAllSessions(
  db: SQLiteDatabase
): Promise<RepertorizationSession[]> {
  return db.getAllAsync<RepertorizationSession>(
    'SELECT * FROM repertorization_sessions ORDER BY updated_at DESC'
  );
}

export async function getSessionById(
  db: SQLiteDatabase,
  id: number
): Promise<RepertorizationSession | null> {
  return db.getFirstAsync<RepertorizationSession>(
    'SELECT * FROM repertorization_sessions WHERE id = ?',
    [id]
  );
}

export async function createSession(
  db: SQLiteDatabase,
  title: string,
  method: string = 'sum_of_degrees'
): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO repertorization_sessions (title, method) VALUES (?, ?)',
    [title, method]
  );
  return result.lastInsertRowId;
}

export async function updateSessionTitle(
  db: SQLiteDatabase,
  id: number,
  title: string
): Promise<void> {
  await db.runAsync(
    "UPDATE repertorization_sessions SET title = ?, updated_at = datetime('now') WHERE id = ?",
    [title, id]
  );
}

export async function updateSessionMethod(
  db: SQLiteDatabase,
  id: number,
  method: string
): Promise<void> {
  await db.runAsync(
    "UPDATE repertorization_sessions SET method = ?, updated_at = datetime('now') WHERE id = ?",
    [method, id]
  );
}

export async function deleteSession(
  db: SQLiteDatabase,
  id: number
): Promise<void> {
  await db.runAsync('DELETE FROM repertorization_sessions WHERE id = ?', [id]);
}

// ============================================================
// Session Rubrics CRUD
// ============================================================

export async function getSessionRubrics(
  db: SQLiteDatabase,
  sessionId: number
): Promise<RepSessionRubric[]> {
  return db.getAllAsync<RepSessionRubric>(
    'SELECT * FROM rep_session_rubrics WHERE session_id = ? ORDER BY sort_order',
    [sessionId]
  );
}

export async function addRubricToSession(
  db: SQLiteDatabase,
  sessionId: number,
  rubricId: number,
  rubricPath: string,
  intensity: number = 1,
  isEliminatory: number = 0
): Promise<number> {
  // Get next sort_order
  const maxResult = await db.getFirstAsync<{ max_order: number | null }>(
    'SELECT MAX(sort_order) as max_order FROM rep_session_rubrics WHERE session_id = ?',
    [sessionId]
  );
  const nextOrder = (maxResult?.max_order ?? 0) + 1;

  const result = await db.runAsync(
    'INSERT INTO rep_session_rubrics (session_id, rubric_id, rubric_path, intensity, is_eliminatory, sort_order) VALUES (?, ?, ?, ?, ?, ?)',
    [sessionId, rubricId, rubricPath, intensity, isEliminatory, nextOrder]
  );

  // Update session timestamp
  await db.runAsync(
    "UPDATE repertorization_sessions SET updated_at = datetime('now') WHERE id = ?",
    [sessionId]
  );

  return result.lastInsertRowId;
}

export async function removeRubricFromSession(
  db: SQLiteDatabase,
  id: number,
  sessionId: number
): Promise<void> {
  await db.runAsync('DELETE FROM rep_session_rubrics WHERE id = ?', [id]);
  await db.runAsync(
    "UPDATE repertorization_sessions SET updated_at = datetime('now') WHERE id = ?",
    [sessionId]
  );
}

export async function updateRubricIntensity(
  db: SQLiteDatabase,
  id: number,
  intensity: number
): Promise<void> {
  await db.runAsync(
    'UPDATE rep_session_rubrics SET intensity = ? WHERE id = ?',
    [intensity, id]
  );
}

export async function toggleRubricEliminatory(
  db: SQLiteDatabase,
  id: number,
  isEliminatory: number
): Promise<void> {
  await db.runAsync(
    'UPDATE rep_session_rubrics SET is_eliminatory = ? WHERE id = ?',
    [isEliminatory, id]
  );
}
