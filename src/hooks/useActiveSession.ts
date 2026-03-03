/**
 * Hook for an active repertorization session.
 * Manages rubrics, intensity, eliminatory flags, method, and scoring.
 */
import { useCallback, useEffect, useState } from 'react';
import { useUserDB, useReferenceDB } from '@/src/db/providers';
import {
  getSessionById,
  getSessionRubrics,
  addRubricToSession,
  removeRubricFromSession,
  updateRubricIntensity,
  toggleRubricEliminatory,
  updateSessionMethod,
  updateSessionTitle,
} from '@/src/db/user/repertorization';
import { getRubricRemediesForIds } from '@/src/db/reference/repertory';
import {
  runRepertorization,
  type RepertorizationResult,
} from '@/src/utils/repertorization-engine';
import type { RepertorizationSession, RepSessionRubric } from '@/src/db/types';
import type { RubricSearchResult } from '@/src/db/reference/repertory';

export function useActiveSession(sessionId: number) {
  const userDb = useUserDB();
  const refDb = useReferenceDB();

  const [session, setSession] = useState<RepertorizationSession | null>(null);
  const [rubrics, setRubrics] = useState<RepSessionRubric[]>([]);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<RepertorizationResult[]>([]);
  const [scoring, setScoring] = useState(false);
  const [hasResults, setHasResults] = useState(false);

  const loadSession = useCallback(async () => {
    setLoading(true);
    try {
      const [s, r] = await Promise.all([
        getSessionById(userDb, sessionId),
        getSessionRubrics(userDb, sessionId),
      ]);
      setSession(s);
      setRubrics(r);
    } catch {
      // silently fail - shows empty state
    } finally {
      setLoading(false);
    }
  }, [userDb, sessionId]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const addRubric = useCallback(
    async (rubricResult: RubricSearchResult) => {
      await addRubricToSession(
        userDb,
        sessionId,
        rubricResult.id,
        rubricResult.full_path
      );
      // Reset results when rubrics change
      setResults([]);
      setHasResults(false);
      await loadSession();
    },
    [userDb, sessionId, loadSession]
  );

  const removeRubric = useCallback(
    async (rubric: RepSessionRubric) => {
      await removeRubricFromSession(userDb, rubric.id, sessionId);
      setResults([]);
      setHasResults(false);
      await loadSession();
    },
    [userDb, sessionId, loadSession]
  );

  const changeIntensity = useCallback(
    async (rubric: RepSessionRubric, intensity: number) => {
      await updateRubricIntensity(userDb, rubric.id, intensity);
      setResults([]);
      setHasResults(false);
      await loadSession();
    },
    [userDb, loadSession]
  );

  const toggleEliminatory = useCallback(
    async (rubric: RepSessionRubric) => {
      await toggleRubricEliminatory(
        userDb,
        rubric.id,
        rubric.is_eliminatory ? 0 : 1
      );
      setResults([]);
      setHasResults(false);
      await loadSession();
    },
    [userDb, loadSession]
  );

  const changeMethod = useCallback(
    async (method: string) => {
      await updateSessionMethod(userDb, sessionId, method);
      setResults([]);
      setHasResults(false);
      await loadSession();
    },
    [userDb, sessionId, loadSession]
  );

  const renameSession = useCallback(
    async (title: string) => {
      await updateSessionTitle(userDb, sessionId, title);
      await loadSession();
    },
    [userDb, sessionId, loadSession]
  );

  const runAnalysis = useCallback(async () => {
    if (!session || !rubrics.length) return;
    setScoring(true);
    try {
      const rubricIds = rubrics.map((r) => r.rubric_id);
      const rubricRemedies = await getRubricRemediesForIds(refDb, rubricIds);

      const sessionInputs = rubrics.map((r) => ({
        rubricId: r.rubric_id,
        intensity: r.intensity,
        isEliminatory: r.is_eliminatory === 1,
      }));

      const scored = runRepertorization(
        session.method as 'sum_of_degrees' | 'sum_of_symptoms' | 'eliminatory',
        sessionInputs,
        rubricRemedies
      );
      setResults(scored);
      setHasResults(true);
    } catch {
      setResults([]);
      setHasResults(false);
    } finally {
      setScoring(false);
    }
  }, [session, rubrics, refDb]);

  return {
    session,
    rubrics,
    loading,
    results,
    scoring,
    hasResults,
    addRubric,
    removeRubric,
    changeIntensity,
    toggleEliminatory,
    changeMethod,
    renameSession,
    runAnalysis,
    refresh: loadSession,
  };
}
