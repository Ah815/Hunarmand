import { useCallback, useState } from 'react';

// Small helper for screens that don't need Redux caching: tracks loading/error/data around an async API call.
export function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: false, error: null });
  const run = useCallback(async (...args) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try { const data = await fn(...args); setState({ data, loading: false, error: null }); return data; }
    catch (error) { setState({ data: null, loading: false, error }); throw error; }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return { ...state, run };
}
