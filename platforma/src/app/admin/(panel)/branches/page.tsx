'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api, useAdmin } from '@/components/admin/AdminProvider';
import { ConfirmDelete } from '@/components/admin/fields';
import { matches, useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import type { Branch } from '@/lib/types';
import { formatPhone } from '@/lib/util';

export default function Branches() {
  const { t, me } = useAdmin();
  const { data, loading, error, reload } = useFetch<{ items: Branch[] }>('/api/admin/branches');
  const [q, setQ] = useState('');
  const sup = me?.user.role === 'SUPER_ADMIN';
  const items = (data?.items ?? []).filter(b => matches(q, b.name, b.slug, b.address.uz, b.phone));
  return (
    <>
      <PageHead title={t('branches')} action={sup && <Link href="/admin/branches/new" className="btn btn-accent">+ {t('add')}</Link>} />
      <input type="search" aria-label={t('filter')} placeholder={t('filter')} className="field mb-4 max-w-sm" value={q} onChange={e => setQ(e.target.value)} />
      {loading ? <p className="text-muted">{t('loading')}</p> : error ? <p className="text-warn">{error}</p> : !items.length ? <p className="text-muted">{t('empty')}</p> : (
        <div className="card overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr className="border-b border-line"><th className="p-3">{t('f_name')}</th><th className="p-3">{t('f_phone')}</th><th className="p-3">{t('f_hours')}</th><th className="p-3">{t('f_active')}</th><th className="p-3 text-right">{t('actions')}</th></tr></thead>
          <tbody>{items.map(b => (
            <tr key={b.id} className="border-b border-line last:border-0">
              <td className="p-3"><Link href={`/admin/branches/${b.id}`} className="font-semibold hover:text-accent">{b.name}</Link><div className="font-mono text-xs text-muted">/{b.slug}</div></td>
              <td className="mono p-3 text-xs">{formatPhone(b.phone)}</td><td className="mono p-3 text-xs">{b.workHours}</td>
              <td className="p-3">{b.isActive ? <span className="chip border-accent/50 text-accent">{t('active')}</span> : <span className="chip">{t('inactive')}</span>}</td>
              <td className="p-3"><div className="flex justify-end gap-2">
                <a className="btn px-2.5 py-1 text-xs" href={`/uz/branches/${b.slug}`} target="_blank" rel="noopener">{t('view')}</a>
                <Link className="btn px-2.5 py-1 text-xs" href={`/admin/branches/${b.id}`}>{t('edit')}</Link>
                {sup && <ConfirmDelete name={b.name} extra={t('confirmBranch')} onConfirm={async () => { await api(`/api/admin/branches/${b.id}`, { method: 'DELETE' }); await reload(); }} />}
              </div></td>
            </tr>))}</tbody>
        </table></div>
      )}
    </>
  );
}
