'use client';
import { useState } from 'react';
import { api, useAdmin } from '@/components/admin/AdminProvider';
import { ConfirmDelete, FormMsg, Text } from '@/components/admin/fields';
import { matches, useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import { Modal } from '@/components/Modal';
import { ROLES, type Branch, type PublicUser, type Role } from '@/lib/types';

type Form = { id?: string; email: string; name: string; role: Role; branchId: string | null; password: string };

export default function Users() {
  const { t, me } = useAdmin();
  const { data, loading, error, reload } = useFetch<{ items: PublicUser[] }>('/api/admin/users');
  const br = useFetch<{ items: Branch[] }>('/api/admin/branches');
  const [q, setQ] = useState(''), [f, setF] = useState<Form | null>(null), [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string; issues?: { path: string; message: string }[] } | null>(null);
  if (me && me.user.role !== 'SUPER_ADMIN') return <p className="text-warn">{t('forbidden')}</p>;
  const items = (data?.items ?? []).filter(u => matches(q, u.name, u.email));
  const bname = (id: string | null) => br.data?.items.find(b => b.id === id)?.name ?? '—';
  const submit = async () => {
    if (!f) return;
    setBusy(true); setMsg(null);
    const body = { email: f.email, name: f.name, role: f.role, branchId: f.role === 'SUPER_ADMIN' ? null : f.branchId, ...(f.password && { password: f.password }) };
    const r = await api(f.id ? `/api/admin/users/${f.id}` : '/api/admin/users', { method: f.id ? 'PUT' : 'POST', json: body });
    setBusy(false);
    if (!r.ok) { setMsg({ kind: 'err', text: r.message, issues: r.issues }); return; }
    setF(null); await reload();
  };
  return (
    <>
      <PageHead title={t('users')} action={<button type="button" className="btn btn-accent" onClick={() => { setMsg(null); setF({ email: '', name: '', role: 'BRANCH_ADMIN', branchId: br.data?.items[0]?.id ?? null, password: '' }); }}>+ {t('newUser')}</button>} />
      <input type="search" aria-label={t('filter')} placeholder={t('filter')} className="field mb-4 max-w-sm" value={q} onChange={e => setQ(e.target.value)} />
      {loading ? <p className="text-muted">{t('loading')}</p> : error ? <p className="text-warn">{error}</p> : (
        <div className="card overflow-x-auto"><table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr className="border-b border-line"><th className="p-3">{t('f_name')}</th><th className="p-3">{t('f_email')}</th><th className="p-3">{t('f_role')}</th><th className="p-3">{t('f_branch')}</th><th className="p-3 text-right">{t('actions')}</th></tr></thead>
          <tbody>{items.map(u => (
            <tr key={u.id} id={u.id} className="border-b border-line last:border-0">
              <td className="p-3 font-semibold">{u.name}{u.mustChangePassword && <span className="ml-2 chip border-warn/50 text-warn">!</span>}</td>
              <td className="mono p-3 text-xs">{u.email}</td><td className="p-3">{t(`role${u.role}`)}</td><td className="p-3">{u.role === 'SUPER_ADMIN' ? '—' : bname(u.branchId)}</td>
              <td className="p-3"><div className="flex justify-end gap-2">
                <button type="button" className="btn px-2.5 py-1 text-xs" onClick={() => { setMsg(null); setF({ id: u.id, email: u.email, name: u.name, role: u.role, branchId: u.branchId, password: '' }); }}>{t('edit')}</button>
                {u.id !== me?.user.id && <ConfirmDelete name={u.name} onConfirm={async () => { await api(`/api/admin/users/${u.id}`, { method: 'DELETE' }); await reload(); }} />}
              </div></td>
            </tr>))}</tbody>
        </table></div>
      )}
      <Modal open={!!f} onClose={() => setF(null)} label={f?.id ? t('edit') : t('newUser')}>
        {f && <form className="space-y-4" onSubmit={e => { e.preventDefault(); submit(); }}>
          <h2 className="text-lg font-bold">{f.id ? t('edit') : t('newUser')}</h2>
          <Text label={t('f_name')} req value={f.name} onChange={v => setF({ ...f, name: v })} />
          <Text label={t('f_email')} req type="email" value={f.email} onChange={v => setF({ ...f, email: v })} />
          <div><label className="label" htmlFor="ur">{t('f_role')}</label>
            <select id="ur" className="field" value={f.role} onChange={e => setF({ ...f, role: e.target.value as Role })}>{ROLES.map(r => <option key={r} value={r}>{t(`role${r}`)}</option>)}</select></div>
          {f.role === 'BRANCH_ADMIN' && <div><label className="label" htmlFor="ubr">{t('f_branch')}</label>
            <select id="ubr" className="field" required value={f.branchId ?? ''} onChange={e => setF({ ...f, branchId: e.target.value || null })}>
              <option value="">—</option>{br.data?.items.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>}
          <Text label={t('f_password')} hint={f.id ? t('h_passwordEdit') : t('h_password')} req={!f.id} type="password" autoComplete="new-password" value={f.password} onChange={v => setF({ ...f, password: v })} />
          <FormMsg msg={msg} />
          <div className="flex justify-end gap-2"><button type="button" className="btn" onClick={() => setF(null)}>{t('cancel')}</button><button type="submit" className="btn btn-accent" disabled={busy}>{busy ? t('saving') : t('save')}</button></div>
        </form>}
      </Modal>
    </>
  );
}
