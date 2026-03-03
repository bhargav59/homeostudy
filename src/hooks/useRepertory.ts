/**
 * Repertory React hooks.
 * All follow the project convention of 300ms debounce for search.
 */
import { useCallback, useEffect, useState } from 'react';
import { useReferenceDB } from '@/src/db/providers';
import type { RepChapter, RepRubric } from '@/src/db/types';
import {
  getChapters,
  getTopRubrics,
  getChildRubrics,
  getRubricById,
  getRubricRemedies,
  searchRubrics,
  type RubricRemedyWithInfo,
  type RubricSearchResult,
} from '@/src/db/reference/repertory';

/**
 * Hook to get chapters for a repertory.
 */
export function useChapters(repertoryId: number) {
  const db = useReferenceDB();
  const [chapters, setChapters] = useState<RepChapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getChapters(db, repertoryId)
      .then((data) => {
        if (!cancelled) {
          setChapters(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setChapters([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, repertoryId]);

  return { chapters, loading };
}

/**
 * Hook to get top-level rubrics for a chapter.
 */
export function useTopRubrics(chapterId: number | null) {
  const db = useReferenceDB();
  const [rubrics, setRubrics] = useState<RepRubric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (chapterId === null) {
      setRubrics([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getTopRubrics(db, chapterId)
      .then((data) => {
        if (!cancelled) {
          setRubrics(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRubrics([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, chapterId]);

  return { rubrics, loading };
}

/**
 * Hook to lazily load child rubrics on demand.
 */
export function useChildRubrics() {
  const db = useReferenceDB();
  const [children, setChildren] = useState<Record<number, RepRubric[]>>({});
  const [loadingIds, setLoadingIds] = useState<Set<number>>(new Set());

  const loadChildren = useCallback(
    async (parentId: number) => {
      if (children[parentId] || loadingIds.has(parentId)) return;

      setLoadingIds((prev) => new Set(prev).add(parentId));
      try {
        const data = await getChildRubrics(db, parentId);
        setChildren((prev) => ({ ...prev, [parentId]: data }));
      } catch {
        setChildren((prev) => ({ ...prev, [parentId]: [] }));
      } finally {
        setLoadingIds((prev) => {
          const next = new Set(prev);
          next.delete(parentId);
          return next;
        });
      }
    },
    [db, children, loadingIds]
  );

  return { children, loadChildren, loadingIds };
}

/**
 * Hook to get a single rubric by ID.
 */
export function useRubric(id: number | null) {
  const db = useReferenceDB();
  const [rubric, setRubric] = useState<RepRubric | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id === null) {
      setRubric(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getRubricById(db, id)
      .then((data) => {
        if (!cancelled) {
          setRubric(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRubric(null);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, id]);

  return { rubric, loading };
}

/**
 * Hook to get remedies for a rubric with grading info.
 */
export function useRubricRemedies(rubricId: number | null) {
  const db = useReferenceDB();
  const [remedies, setRemedies] = useState<RubricRemedyWithInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (rubricId === null) {
      setRemedies([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getRubricRemedies(db, rubricId)
      .then((data) => {
        if (!cancelled) {
          setRemedies(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRemedies([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, rubricId]);

  return { remedies, loading };
}

/**
 * Hook to search rubrics via FTS5 with 300ms debounce.
 */
export function useRubricSearch(query: string) {
  const db = useReferenceDB();
  const [results, setResults] = useState<RubricSearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(() => {
      searchRubrics(db, query)
        .then((data) => {
          if (!cancelled) {
            setResults(data);
            setLoading(false);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setResults([]);
            setLoading(false);
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [db, query]);

  return { results, loading };
}
