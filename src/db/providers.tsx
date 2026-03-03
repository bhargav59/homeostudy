import React, { createContext, useContext, type PropsWithChildren } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { SQLiteProvider, useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';

const REFERENCE_DB_NAME = 'reference.db';
const USER_DB_NAME = 'user.db';

// ============================================================
// Custom contexts for dual-database access
// ============================================================

const ReferenceDBContext = createContext<SQLiteDatabase | null>(null);

/**
 * Hook to get the reference database (read-only).
 * Use this for all reference data queries (remedies, MM, repertory, etc.)
 */
export function useReferenceDB(): SQLiteDatabase {
  const db = useContext(ReferenceDBContext);
  if (!db) {
    throw new Error('useReferenceDB must be used within a ReferenceDatabaseProvider');
  }
  return db;
}

/**
 * Hook to get the user database (read-write).
 * Use this for all user data queries (cases, sessions, bookmarks, etc.)
 */
export function useUserDB(): SQLiteDatabase {
  return useSQLiteContext();
}

// ============================================================
// Bridge component to capture reference DB from SQLiteProvider
// ============================================================

function ReferenceBridge({ children }: PropsWithChildren) {
  const refDb = useSQLiteContext();
  return (
    <ReferenceDBContext.Provider value={refDb}>
      {children}
    </ReferenceDBContext.Provider>
  );
}

// ============================================================
// User DB migration
// ============================================================

async function migrateUserDb(db: SQLiteDatabase) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER,
      gender TEXT,
      contact TEXT,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
      title TEXT,
      chief_complaint TEXT NOT NULL,
      history TEXT,
      observations TEXT,
      analysis TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS case_symptoms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      rubric_id INTEGER,
      symptom_text TEXT NOT NULL,
      intensity INTEGER DEFAULT 2,
      is_characteristic INTEGER DEFAULT 0,
      category TEXT,
      sort_order INTEGER DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS prescriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      remedy_abbr TEXT NOT NULL,
      potency TEXT,
      dosage TEXT,
      frequency TEXT,
      instructions TEXT,
      prescribed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS follow_ups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
      date TEXT NOT NULL DEFAULT (datetime('now')),
      response TEXT,
      notes TEXT,
      next_action TEXT
    );

    CREATE TABLE IF NOT EXISTS repertorization_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      case_id INTEGER REFERENCES cases(id) ON DELETE SET NULL,
      title TEXT,
      method TEXT DEFAULT 'sum_of_degrees',
      repertory_ids TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS rep_session_rubrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id INTEGER NOT NULL REFERENCES repertorization_sessions(id) ON DELETE CASCADE,
      rubric_id INTEGER NOT NULL,
      rubric_path TEXT NOT NULL,
      intensity INTEGER DEFAULT 1,
      is_eliminatory INTEGER DEFAULT 0,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS bookmarks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL,
      label TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      target_type TEXT NOT NULL,
      target_id INTEGER NOT NULL,
      note_text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS search_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      query TEXT NOT NULL,
      search_type TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_preferences (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS user_db_metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_cases_patient ON cases(patient_id);
    CREATE INDEX IF NOT EXISTS idx_case_symptoms_case ON case_symptoms(case_id);
    CREATE INDEX IF NOT EXISTS idx_prescriptions_case ON prescriptions(case_id);
    CREATE INDEX IF NOT EXISTS idx_follow_ups_case ON follow_ups(case_id);
    CREATE INDEX IF NOT EXISTS idx_rep_session_rubrics_session ON rep_session_rubrics(session_id);
    CREATE INDEX IF NOT EXISTS idx_bookmarks_target ON bookmarks(target_type, target_id);
    CREATE INDEX IF NOT EXISTS idx_notes_target ON notes(target_type, target_id);
  `);
}

async function initReferenceDb(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL;');
}

// ============================================================
// UI Components
// ============================================================

function LoadingScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' }}>
      <ActivityIndicator size="large" color="#14b8a6" />
      <Text style={{ color: '#94a3b8', marginTop: 16, fontSize: 16 }}>
        Loading HomeoStudy...
      </Text>
    </View>
  );
}

// ============================================================
// Exported Providers
// ============================================================

/**
 * DatabaseProvider wraps the app with both database providers.
 *
 * Architecture:
 *   SQLiteProvider (reference.db)    <-- outer, captured by ReferenceBridge
 *     ReferenceDBContext.Provider     <-- stores ref DB in custom context
 *       SQLiteProvider (user.db)     <-- inner, default useSQLiteContext()
 *         {children}
 *
 * Hooks:
 *   useReferenceDB() -> reference.db (via ReferenceDBContext)
 *   useUserDB()      -> user.db     (via useSQLiteContext / innermost provider)
 */
export function DatabaseProvider({ children }: PropsWithChildren) {
  return (
    <React.Suspense fallback={<LoadingScreen />}>
      <SQLiteProvider
        databaseName={REFERENCE_DB_NAME}
        onInit={initReferenceDb}
        useSuspense
      >
        <ReferenceBridge>
          <SQLiteProvider
            databaseName={USER_DB_NAME}
            onInit={migrateUserDb}
            useSuspense
          >
            {children}
          </SQLiteProvider>
        </ReferenceBridge>
      </SQLiteProvider>
    </React.Suspense>
  );
}
