'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api, useAdmin } from '@/components/admin/AdminProvider';
import { ConfirmDelete } from '@/components/admin/fields';
import { matches, useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import type { Branch, Zone } from '@/lib/types';
import { formatSum } from '@/lib/util';

export default function Zones() {
  const { t } = useAdmin();
  const { data, loading, error, reload } = useFetch<{ items: Zone[] }>('/api/admin/zones');
  const br = useFetch<{ items: Branch[] }>('/api/admin/branches');
  const [q, setQ] = useState(''), [bf, setBf] = useState('');
  const bname = (id: string) => br.data?.items.find(b => b.id === id)?.name ?? '—';
  const items = (data?.items ?? []).filter(z => (!bf || z.branchId === bf) && matches(q, z.name, z.slug, bname(z.branchId), t(`zoneTypes.${z.type}`)));
  return (
    <>
      <PageHead title={t('zones')} action={<Link href="/admin/zones/new" className="btn btn-accent">+ {t('add')}</Link>} />
      <div className="mb-4 flex flex-wrap gap-2">
        <input type="search" aria-label={t('filter')} placeholder={t('filter')} className="field max-w-sm" value={q} onChange={e => setQ(e.target.value)} />
        {(br.data?.items.length ?? 0) > 1 && <select aria-label={t('f_branch')} className="field w-auto" value={bf} onChange={e => setBf(e.target.value)}>
          <option value="">{t('all')}</option>{br.data?.items.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>}
      </div>
      {loading ? <p className="text-muted">{t('loading')}</p> : error ? <p className="text-warn">{error}</p> : !items.length ? <p className="text-muted">{t('empty')}</p> : (
        <div className="card overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr className="border-b border-line"><th className="p-3">{t('f_name')}</th><th className="p-3">{t('f_branch')}</th><th className="p-3">{t('f_type')}</th><th className="p-3">{t('f_units')}</th><th className="p-3">{t('prices.price1')}</th><th className="p-3 text-right">{t('actions')}</th></tr></thead>
          <tbody>{items.map(z => (
            <tr key={z.id} className="border-b border-line last:border-0">
              <td className="p-3"><Link href={`/admin/zones/${z.id}`} className="font-semibold hover:text-accent">{z.name}</Link></td>
              <td className="p-3">{bname(z.branchId)}</td><td className="p-3">{t(`zoneTypes.${z.type}`)}</td>
              <td className="mono p-3">{z.unitCount}</td><td className="mono p-3 text-xs">{formatSum(z.price1 ?? z.priceDay)}</td>
              <td className="p-3"><div className="flex justify-end gap-2">
                <Link className="btn px-2.5 py-1 text-xs" href={`/admin/zones/${z.id}`}>{t('edit')}</Link>
                <ConfirmDelete name={z.name} onConfirm={async () => { await api(`/api/admin/zones/${z.id}`, { method: 'DELETE' }); await reload(); }} />
              </div></td>
            </tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
