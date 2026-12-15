'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import uz from '../../../messages/admin/uz.json';
import ru from '../../../messages/admin/ru.json';
import en from '../../../messages/admin/en.json';
import type { Locale, PublicUser } from '@/lib/types';

type Dict = { [k: string]: string | Dict };
const DICTS: Record<Locale, Dict> = { uz, ru, en };
const get = (d: Dict, key: string): string | undefined => {
  let cur: string | Dict | undefined = d;
  for (const p of key.split('.')) cur = typeof cur === 'object' ? cur[p] : undefined;
  return typeof cur === 'string' && cur.trim() ? cur : undefined;
};

export type Me = { user: PublicUser; branch: { id: string; name: string } | null; dataMode: 'postgres' | 'sample' };
type Ctx = { lang: Locale; setLang: (l: Locale) => void; t: (k: string, v?: Record<string, string | number>) => string; me: Me | null; setMe: (m: Me | null) => void; reloadMe: () => Promise<Me | null> };
const C = createContext<Ctx | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangS] = useState<Locale>('uz');
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => { try { const l = localStorage.getItem('admin_lang'); if (l === 'ru' || l === 'en' || l === 'uz') setLangS(l); } catch { /* */ } }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const setLang = useCallback((l: Locale) => { setLangS(l); try { localStorage.setItem('admin_lang', l); } catch { /* */ } }, []);
  // Tarjimasi yo'q kalit o'zbekchaga qaytadi
  const t = useCallback((k: string, v?: Record<string, string | number>) => {
    let s = get(DICTS[lang], k) ?? get(DICTS.uz, k) ?? k;
    if (v) for (const [a, b] of Object.entries(v)) s = s.replace(`{${a}}`, String(b));
    return s;
  }, [lang]);
  const reloadMe = useCallback(async () => {
    const r = await fetch('/api/admin/me', { cache: 'no-store' });
    if (!r.ok) { setMe(null); return null; }
    const m = (await r.json()) as Me; setMe(m); return m;
  }, []);
  const value = useMemo(() => ({ lang, setLang, t, me, setMe, reloadMe }), [lang, setLang, t, me, reloadMe]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useAdmin() { const c = useContext(C); if (!c) throw new Error('AdminProvider'); return c; }

/** API chaqiruvi: JSON, xato bo'lsa { error } */
export async function api<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<{ ok: true; data: T } | { ok: false; status: number; message: string; issues?: { path: string; message: string }[] }> {
  const { json: body, ...rest } = init ?? {};
  try {
    const r = await fetch(url, { cache: 'no-store', ...rest, ...(body !== undefined && { body: JSON.stringify(body), headers: { 'content-type': 'application/json', ...(rest.headers ?? {}) } }) });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 && !url.includes('/auth/login')) { location.href = '/admin/login?next=' + encodeURIComponent(location.pathname); }
    if (!r.ok) return { ok: false, status: r.status, message: (data as { message?: string }).message ?? `HTTP ${r.status}`, issues: (data as { issues?: { path: string; message: string }[] }).issues };
    return { ok: true, data: data as T };
  } catch (e) { return { ok: false, status: 0, message: String(e) }; }
}
