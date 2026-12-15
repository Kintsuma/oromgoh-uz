'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, useAdmin } from './AdminProvider';

type Msg = { kind: 'ok' | 'err'; text: string; issues?: { path: string; message: string }[] } | null;
export function useSave(base: string, listHref: string, id: string) {
  const { t } = useAdmin(), router = useRouter();
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<Msg>(null);
  const save = async (body: unknown) => {
    setBusy(true); setMsg(null);
    const isNew = id === 'new';
    const r = await api<{ item: { id: string } }>(isNew ? base : `${base}/${id}`, { method: isNew ? 'POST' : 'PUT', json: body });
    setBusy(false);
    if (!r.ok) { setMsg({ kind: 'err', text: r.message, issues: r.issues }); return null; }
    setMsg({ kind: 'ok', text: t('saved') });
    if (isNew) router.replace(`${listHref}/${r.data.item.id}`);
    return r.data.item;
  };
  return { busy, msg, save, setMsg };
}
