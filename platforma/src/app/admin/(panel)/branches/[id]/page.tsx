'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAdmin } from '@/components/admin/AdminProvider';
import { Check, FormMsg, GalleryInput, ImageInput, L10nInput, Text } from '@/components/admin/fields';
import { useFetch } from '@/components/admin/hooks';
import { PageHead } from '@/components/admin/Shell';
import { useSave } from '@/components/admin/useSave';
import type { Branch } from '@/lib/types';

type Form = Omit<Branch, 'id'> & { coords: string };
const EMPTY: Form = { name: '', slug: '', address: { uz: '' }, landmark: { uz: '' }, description: { uz: '' }, phone: '', telegram: '', bookingBot: '', yandexMapUrl: '', googleMapUrl: '', lat: null, lng: null, coords: '', workHours: '24/7', image: null, gallery: [], isActive: true, sortOrder: 0 };

export default function BranchEdit({ params }: { params: { id: string } }) {
  const { t, me } = useAdmin();
  const isNew = params.id === 'new';
  const { data, error } = useFetch<{ item: Branch }>(isNew ? null : `/api/admin/branches/${params.id}`);
  const [f, setF] = useState<Form>(EMPTY);
  const { busy, msg, save } = useSave('/api/admin/branches', '/admin/branches', params.id);
  useEffect(() => { if (data) { const { id: _i, ...rest } = data.item; setF({ ...rest, coords: rest.lat !== null ? `${rest.lat}, ${rest.lng}` : '' }); } }, [data]);
  const set = <K extends keyof Form>(k: K) => (v: Form[K]) => setF(s => ({ ...s, [k]: v }));
  const sup = me?.user.role === 'SUPER_ADMIN';
  if (error) return <p className="text-warn">{error}</p>;
  return (
    <>
      <PageHead title={isNew ? t('newBranch') : f.name || t('branches')} action={<Link href="/admin/branches" className="btn">← {t('back')}</Link>} />
      <form className="grid gap-6 xl:grid-cols-[1fr_360px]" onSubmit={async e => {
        e.preventDefault();
        const saved = await save({ ...f, lat: null, lng: null, coords: f.coords });
        if (saved) { const b = saved as unknown as Branch; setF(s => ({ ...s, slug: b.slug, lat: b.lat, lng: b.lng, coords: b.lat !== null ? `${b.lat}, ${b.lng}` : s.coords })); }
      }}>
        <div className="card space-y-5 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Text label={t('f_name')} req value={f.name} onChange={set('name')} maxLength={120} />
            <Text label={t('f_slug')} hint={t('h_slug')} value={f.slug} onChange={v => set('slug')(v.toLowerCase())} pattern="[a-z0-9-]*" disabled={!sup} />
          </div>
          <L10nInput label={t('f_address')} req value={f.address} onChange={set('address')} />
          <L10nInput label={t('f_landmark')} value={f.landmark} onChange={set('landmark')} />
          <L10nInput label={t('f_description')} multiline value={f.description} onChange={set('description')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Text label={t('f_phone')} hint={t('h_phone')} req type="tel" value={f.phone} onChange={set('phone')} />
            <Text label={t('f_hours')} hint={t('h_hours')} value={f.workHours} onChange={set('workHours')} />
            <Text label={t('f_telegram')} hint={t('h_telegram')} value={f.telegram} onChange={set('telegram')} />
            <Text label={t('f_bot')} hint={t('h_bot')} value={f.bookingBot} onChange={set('bookingBot')} />
            <Text label={t('f_yandex')} type="url" value={f.yandexMapUrl} onChange={set('yandexMapUrl')} />
            <Text label={t('f_google')} type="url" value={f.googleMapUrl} onChange={set('googleMapUrl')} />
          </div>
          <Text label={t('f_coords')} hint={t('h_coords')} value={f.coords} onChange={set('coords')} />
        </div>
        <div className="space-y-5">
          <div className="card space-y-4 p-5">
            <ImageInput label={t('f_image')} value={f.image} onChange={set('image')} />
            <GalleryInput label={t('f_gallery')} value={f.gallery} onChange={set('gallery')} />
          </div>
          {sup && <div className="card space-y-4 p-5">
            <Check label={t('f_active')} checked={f.isActive} onChange={set('isActive')} />
            <Text label={t('f_order')} hint={t('h_order')} type="number" min={0} value={f.sortOrder} onChange={v => set('sortOrder')(Number(v) || 0)} />
          </div>}
          <FormMsg msg={msg} />
          <button type="submit" className="btn btn-accent w-full" disabled={busy}>{busy ? t('saving') : t('save')}</button>
        </div>
      </form>
    </>
  );
}
