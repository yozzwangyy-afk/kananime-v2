import { useCallback, useEffect, useState } from 'react';

export function useAsync(fn, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let off = false;
    const ac = new AbortController();
    setState({ data: null, error: null, loading: true });
    Promise.resolve(fn(ac.signal)).then(
      (data) => { if (!off) setState({ data, error: null, loading: false }); },
      (error) => {
        if (off || error?.name === 'AbortError') return;
        setState({ data: null, error, loading: false });
      },
    );
    return () => { off = true; ac.abort(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} • Kananime` : 'Kananime';
  }, [title]);
}

export function useDebounced(value, delay = 400) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}
