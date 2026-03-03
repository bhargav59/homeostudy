import { useCallback, useEffect, useState } from 'react';
import { useReferenceDB } from '@/src/db/providers';
import type { Remedy } from '@/src/db/types';
import {
  getAllRemedies,
  searchRemedies,
  getRemedyById,
  getRemedyLetters,
} from '@/src/db/reference/remedies';

/**
 * Hook to get all remedies from the reference database.
 * Uses the reference DB context.
 */
export function useRemedies() {
  const db = useReferenceDB();
  const [remedies, setRemedies] = useState<Remedy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getAllRemedies(db)
      .then((data) => {
        if (!cancelled) {
          setRemedies(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db]);

  return { remedies, loading, error };
}

/**
 * Hook to search remedies by name/abbreviation.
 */
export function useRemedySearch(query: string) {
  const db = useReferenceDB();
  const [results, setResults] = useState<Remedy[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.length < 1) {
      setResults([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(() => {
      searchRemedies(db, query)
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
    }, 300); // 300ms debounce per conventions

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [db, query]);

  return { results, loading };
}

/**
 * Hook to get a single remedy by ID.
 */
export function useRemedy(id: number | null) {
  const db = useReferenceDB();
  const [remedy, setRemedy] = useState<Remedy | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id === null) {
      setRemedy(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getRemedyById(db, id)
      .then((data) => {
        if (!cancelled) {
          setRemedy(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRemedy(null);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, id]);

  return { remedy, loading };
}

/**
 * Hook to get the alphabet index letters.
 */
export function useRemedyLetters() {
  const db = useReferenceDB();
  const [letters, setLetters] = useState<string[]>([]);

  useEffect(() => {
    getRemedyLetters(db)
      .then(setLetters)
      .catch(() => setLetters([]));
  }, [db]);

  return letters;
}
