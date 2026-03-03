/**
 * Hook to load all repertorization sessions with their rubric counts.
 */
import { useCallback, useEffect, useState } from 'react';
import { useUserDB } from '@/src/db/providers';
import { getAllSessions, deleteSession } from '@/src/db/user/repertorization';
import type { RepertorizationSession } from '@/src/db/types';

export interface SessionWithCount extends RepertorizationSession {
  rubric_count: number;
}

export function useRepertorizationSessions() {
  const db = useUserDB();
  const [sessions, setSessions] = useState<SessionWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getAllSessions(db);

      // Fetch rubric counts for all sessions with a single query
      const counts = await db.getAllAsync<{ session_id: number; count: number }>(
        'SELECT session_id, COUNT(*) as count FROM rep_session_rubrics GROUP BY session_id'
      );
      const countMap = new Map(counts.map((c) => [c.session_id, c.count]));

      const withCounts: SessionWithCount[] = rows.map((s) => ({
        ...s,
        rubric_count: countMap.get(s.id) ?? 0,
      }));

      setSessions(withCounts);
    } catch {
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const removeSession = useCallback(
    async (id: number) => {
      await deleteSession(db, id);
      await loadSessions();
    },
    [db, loadSessions]
  );

  return { sessions, loading, refresh: loadSessions, removeSession };
}
