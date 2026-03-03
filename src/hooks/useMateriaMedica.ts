import { useEffect, useState } from 'react';
import { useReferenceDB } from '@/src/db/providers';
import type { MMBook, MMEntry, MMSection } from '@/src/db/types';
import {
  getMMBooks,
  getMMEntriesForRemedy,
  getMMSections,
  getRemedySections,
  searchMMEntries,
} from '@/src/db/reference/materia-medica';

/**
 * Hook to get all materia medica books.
 */
export function useMMBooks() {
  const db = useReferenceDB();
  const [books, setBooks] = useState<MMBook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getMMBooks(db)
      .then((data) => {
        if (!cancelled) {
          setBooks(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [db]);

  return { books, loading };
}

/**
 * Hook to get MM sections for a specific remedy in a specific book.
 */
export function useRemedySections(bookId: number | null, remedyId: number | null) {
  const db = useReferenceDB();
  const [sections, setSections] = useState<MMSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bookId === null || remedyId === null) {
      setSections([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getRemedySections(db, bookId, remedyId)
      .then((data) => {
        if (!cancelled) {
          setSections(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSections([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, bookId, remedyId]);

  return { sections, loading };
}

/**
 * Hook to get all MM entries for a remedy across all books.
 */
export function useMMEntriesForRemedy(remedyId: number | null) {
  const db = useReferenceDB();
  const [entries, setEntries] = useState<(MMEntry & { book_title: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (remedyId === null) {
      setEntries([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    getMMEntriesForRemedy(db, remedyId)
      .then((data) => {
        if (!cancelled) {
          setEntries(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEntries([]);
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [db, remedyId]);

  return { entries, loading };
}

/**
 * Hook for FTS5 search across MM entries.
 */
export function useMMSearch(query: string) {
  const db = useReferenceDB();
  const [results, setResults] = useState<
    (MMEntry & {
      remedy_name: string;
      remedy_abbr: string;
      book_title: string;
      rank: number;
    })[]
  >([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const timer = setTimeout(() => {
      searchMMEntries(db, query)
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
