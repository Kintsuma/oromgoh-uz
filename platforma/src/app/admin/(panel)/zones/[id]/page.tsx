'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAdmin } from '@/components/admin/AdminProvider';
import { FormMsg, GalleryInput, ImageInput, L10nInput, Text } from '@/components/admin/fields';
import { useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import { useSave } from '@/components/admin/useSave';
import { PRESETS } from '@/lib/presets';
import { PRICE_KEYS, SPEC_KEYS, ZONE_TYPES, type Branch, type L10n, type Zone } from '@/lib/types';

type Form = Omit<Zone, 'id'>;
const EMPTY: Form = { branchId: '', slug: '', type: 'STANDARD', name: '', description: { uz: '' }, unitCount: 1, price1: null, price3: null, price5: null, price7: null, priceDay: null, priceWeekend: null, specs: {}, extraSpecs: [], image: null, gallery: [], sortOrder: 0 };
const blank: L10n = { uz: '', ru: '', en: '' };

export default function ZoneEdit({ params }: { params: { id: string } }) {
  const { t, me } = useAdmin();
  const isNew = params.id === 'new';
  const { data, error } = useFetch<{ item: Zone }>(isNew ? null : `/api/admin/zones/${params.id}`);
  const br = useFetch<{ items: Branch[] }>('/api/admin/branches');
  const [f, setF] = useState<Form>(EMPTY), [preset, setPreset] = useState<keyof typeof PRESETS>('STANDARD');
  const { busy, msg, save } = useSave('/api/admin/zones', '/admin/zones', params.id);
  useEffect(() => { if (data) { const { id: _i, ...rest } = data.item; setF(rest); } }, [data]);
  // Filial administratori uchun filial avtomatik o'zi (faqat o'z filiali)
  useEffect(() => { if (isNew && !f.branchId) { const b = me?.user.branchId ?? br.data?.items[0]?.id; if (b) setF(s => ({ ...s, branchId: b })); } }, [isNew, f.branchId, me, br.data]);
  const set = <K extends keyof Form>(k: K) => (v: Form[K]) => setF(s => ({ ...s, [k]: v }));
  if (error) return <p className="text-warn">{error}</p>;
  return (
    <>
      <PageHead title={isNew ? t('newZone') : f.name || t('zones')} action={<Link href="/admin/zones" className="btn">← {t('back')}</Link>} />
      <form className="grid gap-6 xl:grid-cols-[1fr_360px]" onSubmit={async e => { e.preventDefault(); const z = await save(f); if (z) setF(s => ({ ...s, slug: (z as unknown as Zone).slug })); }}>
        <div className="space-y-6">
          <div className="card space-y-5 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="zb">{t('f_branch')}<span className="ml-1 text-warn">*</span></label>
                <select id="zb" className="field" required value={f.branchId} onChange={e => set('branchId')(e.target.value)} disabled={me?.user.role !== 'SUPER_ADMIN'}>
                  {br.data?.items.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select></div>
              <div><label className="label" htmlFor="zt">{t('f_type')}</label>
                <select id="zt" className="field" value={f.type} onChange={e => set('type')(e.target.value as Form['type'])}>{ZONE_TYPES.map(z => <option key={z} value={z}>{t(`zoneTypes.${z}`)}</option>)}</select></div>
              <Text label={t('f_name')} req value={f.name} onChange={set('name')} maxLength={80} />
              <Text label={t('f_slug')} hint={t('h_slug')} value={f.slug} onChange={v => set('slug')(v.toLowerCase())} pattern="[a-z0-9-]*" />
              <Text label={t('f_units')} type="number" min={0} req value={f.unitCount} onChange={v => set('unitCount')(Math.max(0, Math.round(Number(v) || 0)))} />
              <Text label={t('f_order')} hint={t('h_order')} type="number" min={0} value={f.sortOrder} onChange={v => set('sortOrder')(Number(v) || 0)} />
            </div>
            <L10nInput label={t('f_description')} multiline value={f.description} onChange={set('description')} />
          </div>
          <fieldset className="card p-5">
            <legend className="label px-1">{t('f_prices')}</legend>
            <p className="mb-3 text-xs text-muted">{t('h_prices')}</p>
            <div className="grid gap-4 sm:grid-cols-3">
              {PRICE_KEYS.map(k => <Text key={k} label={t(`prices.${k}`)} type="number" min={0} step={1000} inputMode="numeric" className="field mono" value={f[k] ?? ''} onChange={v => set(k)(v === '' ? null : Math.max(0, Math.round(Number(v))))} />)}
            </div>
          </fieldset>
          <fieldset className="card space-y-4 p-5">
            <legend className="label px-1">{t('f_specs')}</legend>
            <div className="flex flex-wrap items-end gap-2">
              <div><label className="label" htmlFor="pr">{t('preset')}</label>
                <select id="pr" className="field w-auto" value={preset} onChange={e => setPreset(e.target.value as keyof typeof PRESETS)}>{Object.keys(PRESETS).map(k => <option key={k} value={k}>{t(`zoneTypes.${k}`)}</option>)}</select></div>
              <button type="button" className="btn" onClick={() => setF(s => ({ ...s, specs: structuredClone(PRESETS[preset].specs), type: s.name ? s.type : PRESETS[preset].type }))}>{t('presetApply')}</button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {SPEC_KEYS.map(k => <L10nInput key={k} label={t(`specs.${k}`)} value={f.specs[k] ?? blank} onChange={v => setF(s => ({ ...s, specs: { ...s.specs, [k]: v } }))} />)}
            </div>
            <div>
              <p className="label">{t('f_extra')}</p>
              <ul className="space-y-3">
                {f.extraSpecs.map((x, i) => (
                  <li key={i} className="grid gap-3 rounded-md border border-line p-3 md:grid-cols-[1fr_1fr_auto]">
                    <L10nInput label={t('f_label')} value={x.label} onChange={v => setF(s => ({ ...s, extraSpecs: s.extraSpecs.map((e, k) => (k === i ? { ...e, label: v } : e)) }))} />
                    <L10nInput label={t('f_value')} value={x.value} onChange={v => setF(s => ({ ...s, extraSpecs: s.extraSpecs.map((e, k) => (k === i ? { ...e, value: v } : e)) }))} />
                    <button type="button" className="btn btn-warn self-end px-2.5 py-1 text-xs" onClick={() => setF(s => ({ ...s, extraSpecs: s.extraSpecs.filter((_, k) => k !== i) }))}>{t('remove')}</button>
                  </li>
                ))}
              </ul>
              <button type="button" className="btn mt-3" onClick={() => setF(s => ({ ...s, extraSpecs: [...s.extraSpecs, { label: { ...blank }, value: { ...blank } }] }))}>+ {t('addExtra')}</button>
            </div>
          </fieldset>
        </div>
        <div className="space-y-5">
          <div className="card space-y-4 p-5">
            <ImageInput label={t('f_image')} value={f.image} onChange={set('image')} />
            <GalleryInput label={t('f_gallery')} value={f.gallery} onChange={set('gallery')} />
          </div>
          <FormMsg msg={msg} />
          <button type="submit" className="btn btn-accent w-full" disabled={busy}>{busy ? t('saving') : t('save')}</button>
        </div>
      </form>
    </>
  );
}
