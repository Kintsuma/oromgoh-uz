'use client';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';
import { Modal } from './Modal';

type Hit = { id: string; title: string; subtitle?: string; href: string };
type Result = { branches: Hit[]; zones: Hit[]; promotions: Hit[] };

export function SearchButton() {
  const t = useTranslations('search'), tn = useTranslations('nav'), locale = useLocale();
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [res, setRes] = useState<Result | null>(null), [busy, setBusy] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setOpen(true); } };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, []);
  useEffect(() => {
    if (q.trim().length < 2) { setRes(null); return; }
    const ac = new AbortController();
    setBusy(true);
    const tm = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q.trim())}&locale=${locale}`, { signal: ac.signal })
        .then(r => r.json() as Promise<Result>).then(setRes).catch(() => undefined).finally(() => setBusy(false));
    }, 180);
    return () => { clearTimeout(tm); ac.abort(); };
  }, [q, locale]);
  const groups: [keyof Result, string][] = [['branches', t('branches')], ['zones', t('zones')], ['promotions', t('promotions')]];
  const empty = res && !res.branches.length && !res.zones.length && !res.promotions.length;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn px-3" aria-label={tn('search')}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <span className="hidden md:inline">{tn('search')}</span>
      </button>
      <Modal open={open} onClose={close} label={t('title')}>
        <label className="label" htmlFor="site-search">{t('title')}</label>
        <input id="site-search" type="search" autoComplete="off" className="field text-base" placeholder={t('placeholder')} value={q} onChange={e => setQ(e.target.value)} />
        <div className="mt-4 space-y-5" aria-live="polite">
          {q.trim().length < 2 && <p className="text-sm text-muted">{t('hint')}</p>}
          {busy && !res && <p className="text-sm text-muted">{t('loading')}</p>}
          {empty && <p className="text-sm text-muted">{t('none')}</p>}
          {res && groups.map(([k, label]) => res[k].length > 0 && (
            <section key={k}>
              <h3 className="label">{label}</h3>
              <ul className="divide-y divide-line rounded-md border border-line">
                {res[k].map(h => (
                  <li key={h.id}><Link href={h.href as never} onClick={close} className="block px-3 py-2 hover:bg-line/40">
                    <span className="font-semibold">{h.title}</span>{h.subtitle && <span className="mt-0.5 block font-mono text-xs text-muted">{h.subtitle}</span>}
                  </Link></li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="mt-5 text-right"><button type="button" className="btn" onClick={close}>{t('close')}</button></div>
      </Modal>
    </>
  );
}
