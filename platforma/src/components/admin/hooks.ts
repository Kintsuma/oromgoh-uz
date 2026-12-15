'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from './AdminProvider';

export function useFetch<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null), [error, setError] = useState<string | null>(null), [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    if (!url) { setLoading(false); return; }
    setLoading(true);
    const r = await api<T>(url);
    if (r.ok) { setData(r.data); setError(null); } else setError(r.message);
    setLoading(false);
  }, [url]);
  useEffect(() => { reload(); }, [reload]);
  return { data, error, loading, reload, setData };
}
export const matches = (q: string, ...parts: (string | null | undefined)[]) => { const s = q.trim().toLowerCase(); return !s || parts.some(p => (p ?? '').toLowerCase().includes(s)); };
