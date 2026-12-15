'use client';
import { useState } from 'react';
import { api, useAdmin } from '@/components/admin/AdminProvider';
import { FormMsg, Text } from '@/components/admin/fields';
import { PageHead } from '@/components/admin/Shell';

export default function Profile() {
  const { t, me, reloadMe } = useAdmin();
  const [cur, setCur] = useState(''), [next, setNext] = useState(''), [rep, setRep] = useState(''), [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string; issues?: { path: string; message: string }[] } | null>(null);
  return (
    <>
      <PageHead title={t('profile')} />
      {me && <div className="card mb-6 max-w-md p-5 text-sm"><p className="font-semibold">{me.user.name}</p><p className="mono text-xs text-muted">{me.user.email}</p><p className="mt-1">{t(`role${me.user.role}`)}{me.branch ? ` · ${me.branch.name}` : ''}</p></div>}
      <form className="card max-w-md space-y-4 p-5" onSubmit={async e => {
        e.preventDefault(); setMsg(null);
        if (next !== rep) { setMsg({ kind: 'err', text: t('pwMismatch') }); return; }
        setBusy(true);
        const r = await api('/api/admin/me/password', { method: 'POST', json: { current: cur, next } });
        setBusy(false);
        if (!r.ok) { setMsg({ kind: 'err', text: r.message, issues: r.issues }); return; }
        setCur(''); setNext(''); setRep(''); setMsg({ kind: 'ok', text: t('pwDone') }); reloadMe();
      }}>
        <h2 className="text-lg font-bold">{t('pwTitle')}</h2>
        {me?.user.mustChangePassword && <p className="text-sm text-warn">{t('mustChange')}</p>}
        <Text label={t('pwCurrent')} req type="password" autoComplete="current-password" value={cur} onChange={setCur} />
        <Text label={t('pwNext')} hint={t('h_password')} req type="password" autoComplete="new-password" minLength={10} value={next} onChange={setNext} />
        <Text label={t('pwRepeat')} req type="password" autoComplete="new-password" value={rep} onChange={setRep} />
        <FormMsg msg={msg} />
        <button type="submit" className="btn btn-accent w-full" disabled={busy}>{busy ? t('saving') : t('save')}</button>
      </form>
    </>
  );
}
