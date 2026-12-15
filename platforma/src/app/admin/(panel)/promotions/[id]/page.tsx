'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAdmin } from '@/components/admin/AdminProvider';
import { Check, FormMsg, ImageInput, L10nInput, Text } from '@/components/admin/fields';
import { useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import { useSave } from '@/components/admin/useSave';
import { PROMO_TYPES, type Branch, type Promotion } from '@/lib/types';

type Form = Omit<Promotion, 'id'>;
const EMPTY: Form = { slug: '', type: 'DISCOUNT', title: { uz: '' }, badge: { uz: '' }, body: { uz: '' }, image: null, startsAt: null, endsAt: null, isFeatured: false, isActive: true, linkUrl: null, linkText: { uz: '' }, branchId: null };
const day = (s: string | null) => (s ? s.slice(0, 10) : '');
const toIso = (v: string, end = false) => (v ? new Date(`${v}T${end ? '23:59:59' : '00:00:00'}+05:00`).toISOString() : null);

export default function PromoEdit({ params }: { params: { id: string } }) {
  const { t, me } = useAdmin();
  const isNew = params.id === 'new';
  const { data, error } = useFetch<{ item: Promotion }>(isNew ? null : `/api/admin/promotions/${params.id}`);
  const br = useFetch<{ items: Branch[] }>('/api/admin/branches');
  const [f, setF] = useState<Form>(EMPTY);
  const { busy, msg, save } = useSave('/api/admin/promotions', '/admin/promotions', params.id);
  const sup = me?.user.role === 'SUPER_ADMIN';
  useEffect(() => { if (data) { const { id: _i, ...rest } = data.item; setF({ ...rest, linkText: rest.linkText ?? { uz: '' } }); } }, [data]);
  useEffect(() => { if (isNew && me && !sup && !f.branchId) setF(s => ({ ...s, branchId: me.user.branchId })); }, [isNew, me, sup, f.branchId]);
  const set = <K extends keyof Form>(k: K) => (v: Form[K]) => setF(s => ({ ...s, [k]: v }));
  if (error) return <p className="text-warn">{error}</p>;
  return (
    <>
      <PageHead title={isNew ? t('newPromo') : f.title.uz || t('promotions')} action={<Link href="/admin/promotions" className="btn">← {t('back')}</Link>} />
      <form className="grid gap-6 xl:grid-cols-[1fr_360px]" onSubmit={async e => { e.preventDefault(); const p = await save(f); if (p) setF(s => ({ ...s, slug: (p as unknown as Promotion).slug })); }}>
        <div className="card space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="pt">{t('f_type')}</label>
              <select id="pt" className="field" value={f.type} onChange={e => set('type')(e.target.value as Form['type'])}>{PROMO_TYPES.map(x => <option key={x} value={x}>{t(`promoTypes.${x}`)}</option>)}</select></div>
            <Text label={t('f_slug')} hint={t('h_slug')} value={f.slug} onChange={v => set('slug')(v.toLowerCase())} pattern="[a-z0-9-]*" />
          </div>
          <L10nInput label={t('f_title')} req value={f.title} onChange={set('title')} />
          <L10nInput label={t('f_badge')} hint={t('h_badge')} value={f.badge} onChange={set('badge')} />
          <L10nInput label={t('f_body')} multiline value={f.body} onChange={set('body')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Text label={t('f_start')} type="date" value={day(f.startsAt)} onChange={v => set('startsAt')(toIso(v))} />
            <Text label={t('f_end')} hint={t('h_end')} type="date" value={day(f.endsAt)} onChange={v => set('endsAt')(toIso(v, true))} />
            <Text label={t('f_link')} type="url" value={f.linkUrl} onChange={v => set('linkUrl')(v || null)} />
          </div>
          <L10nInput label={t('f_linkText')} value={f.linkText ?? { uz: '' }} onChange={set('linkText')} />
        </div>
        <div className="space-y-5">
          <div className="card space-y-4 p-5">
            <ImageInput label={t('f_image')} value={f.image} onChange={set('image')} />
            <div><label className="label" htmlFor="pb">{t('f_promoBranch')}</label>
              <select id="pb" className="field" value={f.branchId ?? ''} disabled={!sup} onChange={e => set('branchId')(e.target.value || null)}>
                {sup && <option value="">{t('anyBranch')}</option>}{br.data?.items.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select></div>
            <Check label={t('f_featured')} checked={f.isFeatured} onChange={set('isFeatured')} />
            <Check label={t('f_active')} checked={f.isActive} onChange={set('isActive')} />
          </div>
          <FormMsg msg={msg} />
          <button type="submit" className="btn btn-accent w-full" disabled={busy}>{busy ? t('saving') : t('save')}</button>
        </div>
      </form>
    </>
  );
}
