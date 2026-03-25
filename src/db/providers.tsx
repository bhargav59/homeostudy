import React, { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import * as FileSystem from 'expo-file-system/legacy';
import { Asset } from 'expo-asset';

const REFERENCE_DB_NAME = 'reference.db';
const USER_DB_NAME = 'user.db';

// ============================================================
// Contexts for dual-database access
// ============================================================

const ReferenceDBContext = createContext<SQLiteDatabase | null>(null);
const UserDBContext = createContext<SQLiteDatabase | null>(null);

export function useReferenceDB(): SQLiteDatabase {
  const db = useContext(ReferenceDBContext);
  if (!db) {
    throw new Error('useReferenceDB must be used within DatabaseProvider');
  }
  return db;
}

export function useUserDB(): SQLiteDatabase {
  const db = useContext(UserDBContext);
  if (!db) {
    throw new Error('useUserDB must be used within DatabaseProvider');
  }
  return db;
}

// ============================================================
// Database initialization (manual — no SQLiteProvider)
// ============================================================

type DbState = {
  loading: boolean;
  status: string;
  error: Error | null;
  refDb: SQLiteDatabase | null;
  userDb: SQLiteDatabase | null;
};

async function ensureReferenceDb(setStatus: (s: string) => void): Promise<SQLiteDatabase> {
  const docDir = FileSystem.documentDirectory;
  if (!docDir) throw new Error('FileSystem.documentDirectory is null');

  const sqliteDir = docDir + 'SQLite/';
  const dbPath = sqliteDir + REFERENCE_DB_NAME;

  // Ensure SQLite directory exists
  const dirInfo = await FileSystem.getInfoAsync(sqliteDir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(sqliteDir, { intermediates: true });
  }

  // Copy from assets if not present
  const dbInfo = await FileSystem.getInfoAsync(dbPath);
  if (!dbInfo.exists) {
    setStatus('Copying reference database...');
    console.log('[DB] Copying reference.db from assets...');
    const asset = Asset.fromModule(require('../../assets/databases/reference.db'));
    await asset.downloadAsync();
    if (!asset.localUri) throw new Error('Failed to download reference.db asset');
    await FileSystem.copyAsync({ from: asset.localUri, to: dbPath });
    console.log('[DB] Reference DB copied to', dbPath);
  } else {
    console.log('[DB] Reference DB already at', dbPath);
  }

  setStatus('Opening reference database...');
  const db = await openDatabaseAsync(REFERENCE_DB_NAME, {}, sqliteDir);
  console.log('[DB] Reference DB opened');
  return db;
}

async function initUserDb(setStatus: (s: string) => void): Promise<SQLiteDatabase> {
  setStatus('Setting up user database...');
  const db = await openDatabaseAsync(USER_DB_NAME);
  console.log('[DB] User DB opened');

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
      title TEXT,
      note_text TEXT NOT NULL,
      category TEXT,
      pinned INTEGER DEFAULT 0,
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

  // Migration: add columns if they don't exist
  const noteCols = await db.getAllAsync<{ name: string }>('PRAGMA table_info(notes)');
  const noteColNames = noteCols.map((c) => c.name);
  if (!noteColNames.includes('title')) {
    await db.execAsync('ALTER TABLE notes ADD COLUMN title TEXT');
  }
  if (!noteColNames.includes('category')) {
    await db.execAsync('ALTER TABLE notes ADD COLUMN category TEXT');
  }
  if (!noteColNames.includes('pinned')) {
    await db.execAsync('ALTER TABLE notes ADD COLUMN pinned INTEGER DEFAULT 0');
  }

  // Migration: add physical generals and mental state columns to cases
  const caseCols = await db.getAllAsync<{ name: string }>('PRAGMA table_info(cases)');
  const caseColNames = caseCols.map((c) => c.name);
  // Physical Generals
  if (!caseColNames.includes('thermal')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN thermal TEXT');
  }
  if (!caseColNames.includes('thirst')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN thirst TEXT');
  }
  if (!caseColNames.includes('appetite')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN appetite TEXT');
  }
  if (!caseColNames.includes('sleep_pattern')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN sleep_pattern TEXT');
  }
  if (!caseColNames.includes('perspiration')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN perspiration TEXT');
  }
  if (!caseColNames.includes('desires')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN desires TEXT');
  }
  if (!caseColNames.includes('aversions')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN aversions TEXT');
  }
  // Mental/Emotional
  if (!caseColNames.includes('mental_state')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN mental_state TEXT');
  }
  if (!caseColNames.includes('fears')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN fears TEXT');
  }
  if (!caseColNames.includes('mood')) {
    await db.execAsync('ALTER TABLE cases ADD COLUMN mood TEXT');
  }

  console.log('[DB] User DB migration complete');
  return db;
}

// ============================================================
// UI
// ============================================================

function LoadingScreen({ status }: { status: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color="#14b8a6" />
      <Text style={styles.loadingText}>Loading HomeoStudy...</Text>
      <Text style={styles.loadingSubText}>{status}</Text>
    </View>
  );
}

function ErrorScreen({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.errorTitle}>Database Error</Text>
      <Text style={styles.errorMsg}>{error.message}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a', padding: 24 },
  loadingText: { color: '#94a3b8', marginTop: 16, fontSize: 16 },
  loadingSubText: { color: '#475569', marginTop: 8, fontSize: 13 },
  errorTitle: { color: '#ef4444', fontSize: 18, fontWeight: '700', marginBottom: 12 },
  errorMsg: { color: '#94a3b8', fontSize: 14, textAlign: 'center', marginBottom: 24 },
  retryBtn: { backgroundColor: '#14b8a6', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600' },
});

// ============================================================
// Exported Provider
// ============================================================

export function DatabaseProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<DbState>({
    loading: true,
    status: 'Initializing...',
    error: null,
    refDb: null,
    userDb: null,
  });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const setStatus = (s: string) => {
      if (!cancelled) setState((prev) => ({ ...prev, status: s }));
    };

    (async () => {
      try {
        console.log('[DB] Starting initialization...');
        const refDb = await ensureReferenceDb(setStatus);
        const userDb = await initUserDb(setStatus);

        if (!cancelled) {
          console.log('[DB] All databases ready');
          setState({ loading: false, status: '', error: null, refDb, userDb });
        }
      } catch (err) {
        console.error('[DB] Initialization failed:', err);
        if (!cancelled) {
          setState({ loading: false, status: '', error: err as Error, refDb: null, userDb: null });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  if (state.loading) {
    return <LoadingScreen status={state.status} />;
  }

  if (state.error) {
    return <ErrorScreen error={state.error} onRetry={() => {
      setState({ loading: true, status: 'Retrying...', error: null, refDb: null, userDb: null });
      setRetryCount((c) => c + 1);
    }} />;
  }

  return (
    <ReferenceDBContext.Provider value={state.refDb}>
      <UserDBContext.Provider value={state.userDb}>
        {children}
      </UserDBContext.Provider>
    </ReferenceDBContext.Provider>
  );
}
