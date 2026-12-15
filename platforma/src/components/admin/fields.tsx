'use client';
import imageCompression from 'browser-image-compression';
import { useId, useState } from 'react';
import type { L10n } from '@/lib/types';
import { api, useAdmin } from './AdminProvider';
import { Modal } from '../Modal';

export function Field({ label, hint, children, req = false, id }: { label: string; hint?: string; children: React.ReactNode; req?: boolean; id?: string }) {
  const { t } = useAdmin();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}{req && <span className="ml-1 normal-case text-warn" title={t('required')}>*</span>}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function Text({ label, hint, value, onChange, req, type = 'text', ...rest }: { label: string; hint?: string; value: string | number | null | undefined; onChange: (v: string) => void; req?: boolean; type?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const id = useId();
  return <Field label={label} hint={hint} req={req} id={id}><input id={id} type={type} className="field" value={value ?? ''} onChange={e => onChange(e.target.value)} required={req} {...rest} /></Field>;
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#CCFF00]" checked={checked} onChange={e => onChange(e.target.checked)} />{label}</label>;
}

const LANGS = [['uz', 'tabUz'], ['ru', 'tabRu'], ['en', 'tabEn']] as const;
/** Uch til uchun alohida tablar va o'zbekchadan avtomatik tarjima (TZ 4.1.7, 4.2.4.6) */
export function L10nInput({ label, hint, value, onChange, multiline = false, req = false }: { label: string; hint?: string; value: L10n; onChange: (v: L10n) => void; multiline?: boolean; req?: boolean }) {
  const { t } = useAdmin();
  const [tab, setTab] = useState<'uz' | 'ru' | 'en'>('uz'), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const id = useId();
  const auto = async () => {
    setBusy(true); setErr('');
    const r = await api<{ ru?: string; en?: string }>('/api/admin/translate', { method: 'POST', json: { text: value.uz, targets: ['ru', 'en'] } });
    setBusy(false);
    if (!r.ok) { setErr(r.message || t('translateFail')); return; }
    onChange({ ...value, ru: r.data.ru ?? value.ru, en: r.data.en ?? value.en });
  };
  const cls = 'field';
  const v = value[tab] ?? '';
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-end justify-between gap-2">
        <label className="label mb-0" htmlFor={id}>{label}{req && <span className="ml-1 text-warn">*</span>}</label>
        <div className="flex items-center gap-1">
          <div role="tablist" className="flex overflow-hidden rounded-md border border-line font-mono text-[11px]">
            {LANGS.map(([l, k]) => (
              <button key={l} type="button" role="tab" aria-selected={tab === l} title={t(k)} onClick={() => setTab(l)}
                className={`px-2 py-1 uppercase ${tab === l ? 'bg-accent text-bg' : (value[l] ?? '').trim() ? 'text-ink' : 'text-warn/80'}`}>{l}</button>
            ))}
          </div>
          <button type="button" className="btn px-2 py-1 text-[11px]" disabled={busy || !value.uz.trim()} onClick={auto}>{busy ? t('translating') : t('autoTranslate')}</button>
        </div>
      </div>
      {multiline ? <textarea id={id} rows={4} className={cls} value={v} onChange={e => onChange({ ...value, [tab]: e.target.value })} lang={tab} required={req && tab === 'uz'} />
        : <input id={id} className={cls} value={v} onChange={e => onChange({ ...value, [tab]: e.target.value })} lang={tab} required={req && tab === 'uz'} />}
      {tab !== 'uz' && !v.trim() && value.uz.trim() && <p className="mt-1 text-xs text-muted">↳ {value.uz.slice(0, 120)}</p>}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {err && <p className="mt-1 text-xs text-warn" role="alert">{err}</p>}
    </div>
  );
}

/** Rasmni brauzerda WebP ga siqib (≈280 KB), oldindan ko'rsatib yuklash (TZ 4.1.4) */
export async function compressAndUpload(file: File): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  let out: Blob = file;
  try { out = await imageCompression(file, { maxSizeMB: 0.27, maxWidthOrHeight: 1920, fileType: 'image/webp', useWebWorker: true, initialQuality: 0.82 }); }
  catch { /* siqib bo'lmasa — asl fayl yuboriladi, server tur va hajmni tekshiradi */ }
  const fd = new FormData();
  fd.append('file', new File([out], file.name.replace(/\.\w+$/, '') + (out.type === 'image/webp' ? '.webp' : ''), { type: out.type || file.type }));
  const r = await fetch('/api/admin/upload', { method: 'POST', body: fd });
  const d = await r.json().catch(() => ({}));
  return r.ok ? { ok: true, url: (d as { url: string }).url } : { ok: false, message: (d as { message?: string }).message ?? `HTTP ${r.status}` };
}

export function ImageInput({ label, value, onChange }: { label: string; value: string | null; onChange: (v: string | null) => void }) {
  const { t } = useAdmin();
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const id = useId();
  return (
    <Field label={label} hint={t('h_image')} id={id}>
      <div className="flex flex-wrap items-start gap-3">
        <div className="h-24 w-36 overflow-hidden rounded-md border border-line bg-bg">{value && <img src={value} alt="" className="h-full w-full object-cover" />}</div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <label className="btn w-fit cursor-pointer">{busy ? t('uploading') : t('upload')}
            <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={async e => {
              const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
              setBusy(true); setErr(''); const r = await compressAndUpload(f); setBusy(false);
              if (r.ok) onChange(r.url); else setErr(r.message);
            }} />
          </label>
          <input className="field text-xs" placeholder={`${t('orUrl')}: /uploads/... `} value={value ?? ''} onChange={e => onChange(e.target.value || null)} />
          {value && <button type="button" className="w-fit text-xs text-warn hover:underline" onClick={() => onChange(null)}>{t('remove')}</button>}
          {err && <p className="text-xs text-warn" role="alert">{err}</p>}
        </div>
      </div>
    </Field>
  );
}

export function GalleryInput({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const { t } = useAdmin();
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  return (
    <Field label={label} hint={t('h_image')}>
      <ul className="flex flex-wrap gap-2">
        {value.map((src, i) => (
          <li key={src + i} className="group relative h-20 w-28 overflow-hidden rounded-md border border-line">
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button type="button" aria-label={t('remove')} className="absolute right-1 top-1 rounded bg-bg/90 px-1.5 text-xs text-warn" onClick={() => onChange(value.filter((_, k) => k !== i))}>✕</button>
          </li>
        ))}
        <li><label className="flex h-20 w-28 cursor-pointer items-center justify-center rounded-md border border-dashed border-line text-xs text-muted hover:border-accent hover:text-accent">
          {busy ? t('uploading') : '+ ' + t('upload')}
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={async e => {
            const fs = Array.from(e.target.files ?? []); e.target.value = ''; if (!fs.length) return;
            setBusy(true); setErr(''); const add: string[] = [];
            for (const f of fs) { const r = await compressAndUpload(f); if (r.ok) add.push(r.url); else setErr(r.message); }
            setBusy(false); onChange([...value, ...add]);
          }} />
        </label></li>
      </ul>
      {err && <p className="mt-1 text-xs text-warn" role="alert">{err}</p>}
    </Field>
  );
}

/** O'chirishdan oldin tasdiqlash (TZ 4.2.4.6) */
export function ConfirmDelete({ name, extra, onConfirm, small = true }: { name: string; extra?: string; onConfirm: () => Promise<void> | void; small?: boolean }) {
  const { t } = useAdmin();
  const [open, setOpen] = useState(false), [busy, setBusy] = useState(false);
  return (
    <>
      <button type="button" className={`btn btn-warn ${small ? 'px-2.5 py-1 text-xs' : ''}`} onClick={() => setOpen(true)}>{t('delete')}</button>
      <Modal open={open} onClose={() => setOpen(false)} label={t('confirmTitle')}>
        <h2 className="text-lg font-bold">{t('confirmTitle')}</h2>
        <p className="mt-2 text-sm">{t('confirmText', { name })}</p>
        {extra && <p className="mt-2 text-sm text-warn">{extra}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn" onClick={() => setOpen(false)}>{t('cancel')}</button>
          <button type="button" className="btn btn-warn" disabled={busy} onClick={async () => { setBusy(true); await onConfirm(); setBusy(false); setOpen(false); }}>{t('confirmYes')}</button>
        </div>
      </Modal>
    </>
  );
}

export function FormMsg({ msg }: { msg: { kind: 'ok' | 'err'; text: string; issues?: { path: string; message: string }[] } | null }) {
  if (!msg) return null;
  return (
    <div role={msg.kind === 'err' ? 'alert' : 'status'} className={`rounded-md border px-3 py-2 text-sm ${msg.kind === 'ok' ? 'border-accent/50 text-accent' : 'border-warn/60 text-warn'}`}>
      {msg.text}
      {msg.issues && msg.issues.length > 0 && <ul className="mt-1 list-disc pl-5 text-xs">{msg.issues.map((i, k) => <li key={k}><span className="font-mono">{i.path}</span>: {i.message}</li>)}</ul>}
    </div>
  );
}
