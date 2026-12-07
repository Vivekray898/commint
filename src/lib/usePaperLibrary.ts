import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  loadPaperMeta,
  loadPublicPapers,
  type PaperLibrary,
  type PaperLibraryMeta,
  type PaperPage,
  type PublicPaperFilter,
} from "./papers";

type State = {
  data: PaperLibrary | null;
  loading: boolean;
  error: string | null;
};

const EMPTY_PAGE: PaperPage = { papers: [], total: 0 };

/**
 * Meta (courses, years, semesters, subjects, counts) is fetched once per
 * session. The optional subject filter adds at most one paginated query.
 */
export function usePublicLibrary(filter?: PublicPaperFilter | null) {
  const [meta, setMeta] = useState<PaperLibraryMeta | null>(null);
  const [page, setPage] = useState<PaperPage>(EMPTY_PAGE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  const filterKey = useMemo(
    () => (filter ? JSON.stringify(filter) : ""),
    [filter]
  );

  const load = useCallback(
    async (force = false) => {
      setLoading(true);
      setError(null);
      try {
        const [nextMeta, nextPage] = await Promise.all([
          loadPaperMeta(force),
          filter ? loadPublicPapers(filter, force) : Promise.resolve(EMPTY_PAGE),
        ]);
        if (!alive.current) return;
        setMeta(nextMeta);
        setPage(nextPage);
        setLoading(false);
      } catch (cause) {
        if (!alive.current) return;
        setError(
          cause instanceof Error ? cause.message : "Kuch galat ho gaya"
        );
        setLoading(false);
      }
    },
    // filterKey is the stable identity of filter; using filter itself would
    // rerun the effect on every render because the object is re-created.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filterKey]
  );

  useEffect(() => {
    alive.current = true;
    void load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  const data = useMemo<PaperLibrary | null>(
    () => (meta ? { ...meta, papers: page.papers } : null),
    [meta, page]
  );

  return {
    data,
    loading,
    error,
    reload: () => load(true),
    hasMore: page.total > page.papers.length,
  };
}
