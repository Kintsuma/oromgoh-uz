'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api, useAdmin } from '@/components/admin/AdminProvider';
import { ConfirmDelete } from '@/components/admin/fields';
import { matches, useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import type { Branch, Promotion } from '@/lib/types';
import { promoVisible } from '@/lib/util';

export default function Promotions() {
  const { t } = useAdmin();
  const { data, loading, error, reload } = useFetch<{ items: Promotion[] }>('/api/admin/promotions');
  const br = useFetch<{ items: Branch[] }>('/api/admin/branches');
  const [q, setQ] = useState('');
  const items = (data?.items ?? []).filter(p => matches(q, p.title.uz, p.title.ru, p.title.en, p.slug, t(`promoTypes.${p.type}`)));
  const d = (s: string | null) => (s ? s.slice(0, 10) : '—');
  return (
    <>
      <PageHead title={t('promotions')} action={<Link href="/admin/promotions/new" className="btn btn-accent">+ {t('add')}</Link>} />
      <input type="search" aria-label={t('filter')} placeholder={t('filter')} className="field mb-4 max-w-sm" value={q} onChange={e => setQ(e.target.value)} />
      {loading ? <p className="text-muted">{t('loading')}</p> : error ? <p className="text-warn">{error}</p> : !items.length ? <p className="text-muted">{t('empty')}</p> : (
        <div className="card overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr className="border-b border-line"><th className="p-3">{t('f_title')}</th><th className="p-3">{t('f_type')}</th><th className="p-3">{t('f_promoBranch')}</th><th className="p-3">{t('f_end')}</th><th className="p-3">{t('f_active')}</th><th className="p-3 text-right">{t('actions')}</th></tr></thead>
          <tbody>{items.map(p => {
            const vis = promoVisible(p), expired = p.isActive && !vis;
            return (
              <tr key={p.id} className="border-b border-line last:border-0">
                <td className="p-3"><Link href={`/admin/promotions/${p.id}`} className="font-semibold hover:text-accent">{p.title.uz}</Link>{p.isFeatured && <span className="ml-2 chip border-accent/50 text-accent">★ {t('featured')}</span>}</td>
                <td className="p-3">{t(`promoTypes.${p.type}`)}</td><td className="p-3">{br.data?.items.find(b => b.id === p.branchId)?.name ?? t('anyBranch')}</td>
                <td className="mono p-3 text-xs">{d(p.endsAt)}</td>
                <td className="p-3">{vis ? <span className="chip border-accent/50 text-accent">{t('active')}</span> : expired ? <span className="chip border-warn/50 text-warn">{t('expired')}</span> : <span className="chip">{t('inactive')}</span>}</td>
                <td className="p-3"><div className="flex justify-end gap-2">
                  {vis && <a className="btn px-2.5 py-1 text-xs" href={`/uz/promotions/${p.slug}`} target="_blank" rel="noopener">{t('view')}</a>}
                  <Link className="btn px-2.5 py-1 text-xs" href={`/admin/promotions/${p.id}`}>{t('edit')}</Link>
                  <ConfirmDelete name={p.title.uz} onConfirm={async () => { await api(`/api/admin/promotions/${p.id}`, { method: 'DELETE' }); await reload(); }} />
                </div></td>
              </tr>);
          })}</tbody>
        </table></div>
      )}
    </>
  );
}
