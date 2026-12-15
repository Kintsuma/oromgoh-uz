'use client';
import { useState } from 'react';
import { api, useAdmin } from '@/components/admin/AdminProvider';
import { AdminLang } from '@/components/admin/Shell';

export default function Login() {
  const { t } = useAdmin();
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form className="card w-full max-w-sm space-y-4 p-6" onSubmit={async e => {
        e.preventDefault(); setBusy(true); setErr('');
        const r = await api<{ user: { mustChangePassword: boolean } }>('/api/admin/auth/login', { method: 'POST', json: { email, password } });
        setBusy(false);
        if (!r.ok) { setErr(r.message || t('loginFail')); return; }
        const next = new URLSearchParams(location.search).get('next');
        location.href = r.data.user.mustChangePassword ? '/admin/profile' : next && next.startsWith('/admin') ? next : '/admin';
      }}>
        <div className="flex items-center justify-between">
          <p className="text-lg font-extrabold">Oromgoh<span className="text-accent">.uz</span></p>
          <AdminLang />
        </div>
        <h1 className="text-xl font-bold">{t('loginTitle')}</h1>
        <div><label className="label" htmlFor="em">{t('email')}</label><input id="em" type="email" autoComplete="username" required className="field" value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div><label className="label" htmlFor="pw">{t('password')}</label><input id="pw" type="password" autoComplete="current-password" required className="field" value={password} onChange={e => setPassword(e.target.value)} /></div>
        {err && <p role="alert" className="text-sm text-warn">{err}</p>}
        <button type="submit" disabled={busy} className="btn btn-accent w-full">{busy ? t('loading') : t('loginBtn')}</button>
        <a href="/" className="block text-center text-xs text-muted hover:text-ink">← {t('openSite')}</a>
      </form>
    </main>
  );
}
