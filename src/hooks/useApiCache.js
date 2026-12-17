import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

const DEBOUNCE_MS = 400; // Debounce API calls to avoid rate-limiting on HMR

export default function useApiCache(endpoint, options = {}) {
  const { transform, initialValue, enabled = true } = options;
  const [data, setData] = useState(initialValue);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  // Store refs so inline transform/initialValue props do not recreate fetchData
  const initialValueRef = useRef(initialValue);
  initialValueRef.current = initialValue;
  const transformRef = useRef(transform);
  transformRef.current = transform;

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;

    setLoading(true);
    setError(null);

    try {
      const res = await api.get(endpoint);
      if (!mountedRef.current) return;

      const currentTransform = transformRef.current;
      let result;
      if (currentTransform) {
        result = currentTransform(res);
      } else if (res.data?.data !== undefined) {
        result = res.data.data;
      } else if (res.data !== undefined) {
        result = res.data;
      } else {
        result = res;
      }

      if (result === null || result === undefined) {
        result = Array.isArray(initialValueRef.current) ? [] : {};
      }

      setData(result);
    } catch (err) {
      if (!mountedRef.current) return;

      if (err.code === 'ERR_CANCELED' || err.name === 'AbortError' || err.name === 'CanceledError') {
        return;
      }

      setError(err.message || 'Failed to fetch data');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    mountedRef.current = true;
    if (!enabled) return;

    const timer = setTimeout(() => {
      fetchData();
    }, DEBOUNCE_MS);

    return () => {
      mountedRef.current = false;
      clearTimeout(timer);
    };
  }, [fetchData, enabled]);

  const refetch = useCallback(() => fetchData(), [fetchData]);

  return { data, loading, error, refetch, setData };
}
