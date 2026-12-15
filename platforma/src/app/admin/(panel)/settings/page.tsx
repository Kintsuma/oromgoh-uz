'use client';
import { useEffect, useState } from 'react';
import { api, useAdmin } from '@/components/admin/AdminProvider';
import { Check, FormMsg, ImageInput, L10nInput, Text } from '@/components/admin/fields';
import { useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import { DEFAULT_SETTINGS, type Settings } from '@/lib/types';

export default function SettingsPage() {
  const { t, me } = useAdmin();
  const { data, error } = useFetch<{ item: Settings }>('/api/admin/settings');
  const [f, setF] = useState<Settings>(DEFAULT_SETTINGS), [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string; issues?: { path: string; message: string }[] } | null>(null);
  useEffect(() => { if (data) setF(data.item); }, [data]);
  if (me && me.user.role !== 'SUPER_ADMIN') return <p className="text-warn">{t('forbidden')}</p>;
  if (error) return <p className="text-warn">{error}</p>;
  const set = <K extends keyof Settings>(k: K) => (v: Settings[K]) => setF(s => ({ ...s, [k]: v }));
  return (
    <>
      <PageHead title={t('settings')} />
      <form className="grid max-w-5xl gap-6 lg:grid-cols-2" onSubmit={async e => {
        e.preventDefault(); setBusy(true); setMsg(null);
        const r = await api<{ item: Settings }>('/api/admin/settings', { method: 'POST', json: f });
        setBusy(false); setMsg(r.ok ? { kind: 'ok', text: t('saved') } : { kind: 'err', text: r.message, issues: r.issues });
      }}>
        <div className="card space-y-4 p-5">
          <Text label={t('f_siteName')} req value={f.siteName} onChange={set('siteName')} />
          <L10nInput label={t('f_footer')} multiline value={f.footer} onChange={set('footer')} />
          <Text label={t('f_phone')} hint={t('h_phone')} type="tel" value={f.phone} onChange={set('phone')} />
          <Text label={t('f_telegram')} hint={t('h_telegram')} value={f.telegram} onChange={set('telegram')} />
          <Text label={t('f_instagram')} value={f.instagram} onChange={set('instagram')} />
          <Text label={t('f_bookingBot')} hint={t('h_telegram')} value={f.bookingBot} onChange={set('bookingBot')} />
          <Check label={t('f_showMap')} checked={f.showMap} onChange={set('showMap')} />
        </div>
        <div className="space-y-5">
          <div className="card space-y-4 p-5">
            <ImageInput label={t('f_logo')} value={f.logoUrl} onChange={set('logoUrl')} />
            <ImageInput label={t('f_favicon')} value={f.faviconUrl} onChange={set('faviconUrl')} />
          </div>
          <FormMsg msg={msg} />
          <button type="submit" className="btn btn-accent w-full" disabled={busy}>{busy ? t('saving') : t('save')}</button>
        </div>
      </form>
    </>
  );
}
