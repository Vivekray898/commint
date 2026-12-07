import { useCallback, useEffect, useRef, useState } from "react";
import {
  loadPublicLibrary,
  type PaperLibrary,
} from "./papers";

type State = {
  data: PaperLibrary | null;
  loading: boolean;
  error: string | null;
};

/** Public library data, fetched fresh on every screen change (10s cache safe). */
export function usePublicLibrary() {
  const [state, setState] = useState<State>({
    data: null,
    loading: true,
    error: null,
  });
  const alive = useRef(true);

  const load = useCallback(async (force = false) => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await loadPublicLibrary(force);
      if (alive.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (alive.current) {
        setState({
          data: null,
          loading: false,
          error: error instanceof Error ? error.message : "Kuch galat ho gaya",
        });
      }
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    void load();
    return () => {
      alive.current = false;
    };
  }, [load]);

  return { ...state, reload: () => load(true) };
}
