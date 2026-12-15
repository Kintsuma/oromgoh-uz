'use client';
import Link from 'next/link';
import { useAdmin } from '@/components/admin/AdminProvider';
import { useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import type { Branch, Promotion, Zone } from '@/lib/types';
import { promoVisible } from '@/lib/util';

export default function Dashboard() {
  const { t, me } = useAdmin();
  const b = useFetch<{ items: Branch[] }>('/api/admin/branches'), z = useFetch<{ items: Zone[] }>('/api/admin/zones'), p = useFetch<{ items: Promotion[] }>('/api/admin/promotions');
  const sup = me?.user.role === 'SUPER_ADMIN';
  const stats: [string, number | string][] = [
    [t('statBranches'), b.data?.items.length ?? '…'], [t('statZones'), z.data?.items.length ?? '…'],
    [t('statUnits'), z.data ? z.data.items.reduce((a, x) => a + x.unitCount, 0) : '…'], [t('statPromos'), p.data ? p.data.items.filter(x => promoVisible(x)).length : '…']
  ];
  return (
    <>
      <PageHead title={t('dashboard')} />
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([l, v]) => <div key={l} className="card p-4"><dt className="text-xs uppercase tracking-wider text-muted">{l}</dt><dd className="mono mt-1 text-3xl font-semibold text-accent">{v}</dd></div>)}
      </dl>
      <h2 className="label mt-8">{t('quick')}</h2>
      <div className="flex flex-wrap gap-2">
        {sup && <Link href="/admin/branches/new" className="btn">+ {t('newBranch')}</Link>}
        <Link href="/admin/zones/new" className="btn">+ {t('newZone')}</Link>
        <Link href="/admin/promotions/new" className="btn">+ {t('newPromo')}</Link>
        {sup && <Link href="/admin/users" className="btn">+ {t('newUser')}</Link>}
      </div>
    </>
  );
}
