import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { safeRead } from '@/lib/data';
import { DEFAULT_SETTINGS, PRICE_KEYS, SPEC_KEYS, ZONE_TYPES, type Branch, type Locale } from '@/lib/types';
import { formatPhone, formatSum, promoVisible, telHref, telegramHandle, telegramUrl, tr } from '@/lib/util';
import { BookingButton } from '@/components/Booking';
import { Gallery } from '@/components/Gallery';
import { ZoneList, type ZoneView } from '@/components/ZoneList';
import { PromoCard } from '@/components/PromoCard';
import { DataDown } from '@/components/DataDown';

type P = { params: { locale: Locale; slug: string } };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { data: b } = await safeRead(r => r.getBranchBySlug(params.slug), null as Branch | null);
  if (!b || !b.isActive) return {};
  return { title: b.name, description: tr(b.description, params.locale).slice(0, 160), openGraph: { images: b.image ? [b.image] : [] } };
}

export default async function BranchPage({ params }: P) {
  const { locale } = params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { data, error } = await safeRead(async r => {
    const b = await r.getBranchBySlug(params.slug);
    if (!b || !b.isActive) return null;
    const [zones, promos, settings] = await Promise.all([r.listZones({ branchId: b.id }), r.listPromotions({ branchId: b.id }), r.getSettings()]);
    return { b, zones, promos: promos.filter(p => promoVisible(p)), settings };
  }, null);
  if (error) return <DataDown />;
  if (!data) notFound();
  const { b, zones, promos, settings } = data;
  const bot = b.bookingBot || settings.bookingBot || DEFAULT_SETTINGS.bookingBot;
  const sum = t('units.sum');
  const tg = telegramUrl(b.telegram), bt = telegramUrl(bot);

  const views: ZoneView[] = zones.map(z => ({
    id: z.id, slug: z.slug, type: z.type, typeLabel: t(`zoneType.${z.type}`), name: z.name, description: tr(z.description, locale), image: z.image, gallery: z.gallery,
    units: t('branch.units', { count: z.unitCount }),
    headline: z.price1 !== null ? `${formatSum(z.price1, sum)} / ${t('branch.perNight')}` : z.priceDay !== null ? `${formatSum(z.priceDay, sum)} · ${t('branch.dayVisit')}` : '—',
    main: [tr(z.specs.area, locale), tr(z.specs.capacity, locale), tr(z.specs.view, locale)].filter(Boolean).join(' · '),
    specs: [...SPEC_KEYS.map(k => [t(`spec.${k}`), tr(z.specs[k], locale)] as [string, string]), ...z.extraSpecs.map(e => [tr(e.label, locale), tr(e.value, locale)] as [string, string])].filter(([, v]) => v && v !== '—'),
    prices: PRICE_KEYS.filter(k => z[k] !== null).map(k => [t(`price.${k}`), formatSum(z[k], sum)] as [string, string])
  }));
  const present = ZONE_TYPES.filter(ty => zones.some(z => z.type === ty));
  const row = 'flex flex-col gap-0.5 border-b border-line py-3 last:border-0 sm:flex-row sm:gap-4';

  return (
    <>
      <section className="relative border-b border-line">
        {b.image && <img src={b.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
        <div className="absolute inset-0 bg-gradient-to-t from-bg to-bg/40" aria-hidden="true" />
        <div className="wrap relative py-14">
          <nav aria-label="breadcrumb" className="font-mono text-xs text-muted"><Link href="/" className="hover:text-accent">{t('nav.home')}</Link> / <Link href="/#filiallar" className="hover:text-accent">{t('branch.backToList')}</Link></nav>
          <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{b.name}</h1>
          <p className="mt-3 max-w-2xl text-ink/80">{tr(b.description, locale)}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BookingButton phone={b.phone} telegram={b.telegram} bot={bot} label={t('branch.book')} accent />
            {b.yandexMapUrl && <a className="btn" href={b.yandexMapUrl} target="_blank" rel="noopener">{t('branch.yandex')}</a>}
            {b.googleMapUrl && <a className="btn" href={b.googleMapUrl} target="_blank" rel="noopener">{t('branch.google')}</a>}
          </div>
        </div>
      </section>

      <div className="wrap grid gap-8 py-10 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-10">
          <section>
            <h2 className="text-2xl font-bold">{t('branch.zones')}</h2>
            {views.length ? <ZoneList zones={views} types={present.map(ty => [ty, t(`zoneType.${ty}`)])} allLabel={t('branch.all')} labels={{ specs: t('branch.specs'), prices: t('branch.prices'), book: t('branch.book'), gallery: t('branch.gallery') }} booking={{ phone: b.phone, telegram: b.telegram, bot }} />
              : <p className="mt-4 text-muted">{t('branch.noZones')}</p>}
          </section>
          {b.gallery.length > 0 && <section><h2 className="mb-4 text-2xl font-bold">{t('branch.gallery')}</h2><Gallery images={b.gallery} label={`${b.name} — ${t('branch.gallery')}`} /></section>}
          {promos.length > 0 && <section><h2 className="mb-4 text-2xl font-bold">{t('branch.promos')}</h2><div className="grid gap-5 sm:grid-cols-2">{promos.map(p => <PromoCard key={p.id} p={p} locale={locale} />)}</div></section>}
        </div>
        <aside className="card h-fit p-5 lg:sticky lg:top-24">
          <dl className="text-sm">
            <div className={row}><dt className="w-28 shrink-0 text-muted">{t('branch.address')}</dt><dd>{tr(b.address, locale)}</dd></div>
            {tr(b.landmark, locale) && <div className={row}><dt className="w-28 shrink-0 text-muted">{t('branch.landmark')}</dt><dd>{tr(b.landmark, locale)}</dd></div>}
            <div className={row}><dt className="w-28 shrink-0 text-muted">{t('branch.phone')}</dt><dd><a className="mono hover:text-accent" href={telHref(b.phone)}>{formatPhone(b.phone)}</a></dd></div>
            <div className={row}><dt className="w-28 shrink-0 text-muted">{t('branch.hours')}</dt><dd className="mono">{b.workHours || '24/7'}</dd></div>
            {tg && <div className={row}><dt className="w-28 shrink-0 text-muted">{t('branch.telegram')}</dt><dd><a className="hover:text-accent" href={tg} target="_blank" rel="noopener">{telegramHandle(b.telegram)}</a></dd></div>}
            {bt && <div className={row}><dt className="w-28 shrink-0 text-muted">{t('branch.bot')}</dt><dd><a className="hover:text-accent" href={bt} target="_blank" rel="noopener">{telegramHandle(bot)}</a></dd></div>}
          </dl>
        </aside>
      </div>
    </>
  );
}

export function generateStaticParams() { return []; }
