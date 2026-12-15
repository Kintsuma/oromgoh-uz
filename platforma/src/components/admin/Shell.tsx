'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { LOCALES } from '@/lib/types';
import { api, useAdmin } from './AdminProvider';

export function AdminLang() {
  const { lang, setLang, t } = useAdmin();
  return (
    <div role="group" aria-label={t('language')} className="flex overflow-hidden rounded-md border border-line font-mono text-xs">
      {LOCALES.map(l => <button key={l} type="button" aria-pressed={l === lang} onClick={() => setLang(l)} className={`px-2 py-1 uppercase ${l === lang ? 'bg-accent text-bg' : 'text-muted hover:text-ink'}`}>{l}</button>)}
    </div>
  );
}

type Hit = { href: string; title: string; kind: string };
function PanelSearch() {
  const { t } = useAdmin(), router = useRouter();
  const [q, setQ] = useState(''), [pool, setPool] = useState<Hit[] | null>(null), [open, setOpen] = useState(false);
  const load = async () => {
    if (pool) return;
    const [b, z, p, u] = await Promise.all([api<{ items: { id: string; name: string }[] }>('/api/admin/branches'), api<{ items: { id: string; name: string }[] }>('/api/admin/zones'),
      api<{ items: { id: string; title: { uz: string } }[] }>('/api/admin/promotions'), api<{ items: { id: string; name: string; email: string }[] }>('/api/admin/users')]);
    setPool([
      ...(b.ok ? b.data.items.map(x => ({ href: `/admin/branches/${x.id}`, title: x.name, kind: t('branches') })) : []),
      ...(z.ok ? z.data.items.map(x => ({ href: `/admin/zones/${x.id}`, title: x.name, kind: t('zones') })) : []),
      ...(p.ok ? p.data.items.map(x => ({ href: `/admin/promotions/${x.id}`, title: x.title.uz, kind: t('promotions') })) : []),
      ...(u.ok ? u.data.items.map(x => ({ href: `/admin/users#${x.id}`, title: `${x.name} <${x.email}>`, kind: t('users') })) : [])
    ]);
  };
  const hits = useMemo(() => { const s = q.trim().toLowerCase(); return s.length < 2 || !pool ? [] : pool.filter(h => h.title.toLowerCase().includes(s)).slice(0, 10); }, [q, pool]);
  return (
    <div className="relative w-full max-w-xs">
      <label htmlFor="psearch" className="sr-only">{t('search')}</label>
      <input id="psearch" type="search" className="field py-1.5" placeholder={t('searchPh')} value={q} onFocus={() => { load(); setOpen(true); }} onBlur={() => setTimeout(() => setOpen(false), 150)} onChange={e => setQ(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && hits[0]) { router.push(hits[0].href); setQ(''); } }} />
      {open && hits.length > 0 && (
        <ul className="card absolute left-0 right-0 top-full z-30 mt-1 max-h-80 overflow-auto py-1 shadow-xl">
          {hits.map(h => <li key={h.href}><Link href={h.href} className="block px-3 py-1.5 text-sm hover:bg-line/50" onClick={() => setQ('')}>{h.title} <span className="font-mono text-[10px] text-muted">{h.kind}</span></Link></li>)}
        </ul>
      )}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { t, me, reloadMe } = useAdmin();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  useEffect(() => { reloadMe(); }, [reloadMe]);
  useEffect(() => { setMenu(false); }, [path]);
  const sup = me?.user.role === 'SUPER_ADMIN';
  const nav = [['/admin', 'dashboard'], ['/admin/branches', 'branches'], ['/admin/zones', 'zones'], ['/admin/promotions', 'promotions'], ...(sup ? [['/admin/users', 'users'], ['/admin/settings', 'settings']] : []), ['/admin/profile', 'profile']];
  const active = (h: string) => (h === '/admin' ? path === h : path.startsWith(h));
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[230px_1fr]">
      <aside className={`${menu ? 'block' : 'hidden'} border-b border-line bg-card lg:block lg:min-h-screen lg:border-b-0 lg:border-r`}>
        <div className="hidden p-4 lg:block"><Link href="/admin" className="text-lg font-extrabold">Oromgoh<span className="text-accent">.uz</span></Link><p className="font-mono text-[10px] uppercase tracking-widest text-muted">{t('panel')}</p></div>
        <nav className="flex flex-col gap-0.5 p-2">
          {nav.map(([h, k]) => <Link key={h} href={h!} aria-current={active(h!) ? 'page' : undefined} className={`rounded-md px-3 py-2 text-sm ${active(h!) ? 'bg-accent text-bg font-semibold' : 'text-muted hover:bg-line/50 hover:text-ink'}`}>{t(k!)}</Link>)}
        </nav>
        {me && <div className="border-t border-line p-4 text-xs text-muted"><p className="font-semibold text-ink">{me.user.name}</p><p>{t(`role${me.user.role}`)}</p>{me.branch && <p>{t('yourBranch')}: {me.branch.name}</p>}</div>}
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-line bg-bg/95 px-4 py-2 backdrop-blur">
          <button type="button" className="btn px-2.5 lg:hidden" aria-expanded={menu} onClick={() => setMenu(m => !m)}>☰</button>
          <PanelSearch />
          <div className="ml-auto flex items-center gap-2">
            <AdminLang />
            <a href="/" target="_blank" rel="noopener" className="btn px-2.5 py-1 text-xs">{t('openSite')} ↗</a>
            <button type="button" className="btn px-2.5 py-1 text-xs" onClick={async () => { await api('/api/admin/auth/logout', { method: 'POST' }); location.href = '/admin/login'; }}>{t('logout')}</button>
          </div>
        </header>
        {me?.dataMode === 'sample' && <p className="border-b border-line bg-accent/10 px-4 py-2 text-xs text-accent">{t('sampleMode')}</p>}
        {me?.user.mustChangePassword && path !== '/admin/profile' && <p role="alert" className="border-b border-warn/50 bg-warn/10 px-4 py-2 text-sm text-warn">{t('mustChange')} <Link href="/admin/profile" className="font-semibold underline">{t('changeNow')}</Link></p>}
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}

export function PageHead({ title, action }: { title: string; action?: React.ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">{title}</h1>{action}</div>;
}
