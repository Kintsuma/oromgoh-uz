import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { safeRead } from '@/lib/data';
import { DEFAULT_SETTINGS, type Locale } from '@/lib/types';
import { formatSum, promoVisible, tr } from '@/lib/util';
import { PromoCard } from '@/components/PromoCard';
import { BranchMapLoader } from '@/components/BranchMapLoader';
import { BookingButton } from '@/components/Booking';
import { DataDown } from '@/components/DataDown';

export default async function Home({ params }: { params: { locale: Locale } }) {
  const locale = params.locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { data, error } = await safeRead(async r => {
    const [branches, zones, promos, settings] = await Promise.all([r.listBranches({ activeOnly: true }), r.listZones(), r.listPromotions(), r.getSettings()]);
    return { branches, zones, promos, settings };
  }, { branches: [], zones: [], promos: [], settings: DEFAULT_SETTINGS });
  const { branches, settings } = data;
  const activeIds = new Set(branches.map(b => b.id));
  const zones = data.zones.filter(z => activeIds.has(z.branchId));
  const promos = data.promos.filter(p => promoVisible(p) && (!p.branchId || activeIds.has(p.branchId))).slice(0, 6);
  const units = zones.reduce((a, z) => a + z.unitCount, 0);
  const sum = t('units.sum');
  const hero = branches.find(b => b.image)?.image;

  return (
    <>
      {error && <DataDown />}
      <section className="relative overflow-hidden border-b border-line">
        {hero && <img src={hero} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" fetchPriority="high" />}
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/20" aria-hidden="true" />
        <div className="wrap relative py-20 sm:py-28">
          <p className="kicker">{t('home.kicker')}</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl">{t('home.title')}</h1>
          <p className="mt-5 max-w-xl text-lg text-ink/80">{t('home.lead')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#filiallar" className="btn btn-accent">{t('home.ctaBranches')}</Link>
            <BookingButton phone={settings.phone} telegram={settings.telegram} bot={settings.bookingBot} label={t('home.ctaBook')} />
          </div>
          <dl className="mt-12 grid max-w-xl grid-cols-3 gap-px overflow-hidden rounded-lg border border-line bg-line">
            {[[branches.length, t('home.statBranches')], [units, t('home.statUnits')], ['24/7', t('home.statOpen')]].map(([v, l]) => (
              <div key={String(l)} className="bg-card/90 p-4"><dt className="text-xs text-muted">{l}</dt><dd className="mono mt-1 text-2xl font-semibold text-accent">{v}</dd></div>
            ))}
          </dl>
        </div>
      </section>

      <section id="filiallar" className="wrap scroll-mt-20 py-16">
        <h2 className="text-3xl font-bold">{t('home.branchesTitle')}</h2>
        <p className="mt-2 text-muted">{t('home.branchesLead')}</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map(b => {
            const bz = zones.filter(z => z.branchId === b.id);
            const prices = bz.map(z => z.price1).filter((x): x is number => x !== null);
            const from = prices.length ? Math.min(...prices) : null;
            return (
              <Link key={b.id} href={`/branches/${b.slug}`} className="card group overflow-hidden transition hover:border-accent">
                <div className="aspect-[16/10] overflow-hidden bg-line">{b.image && <img src={b.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}</div>
                <div className="p-4">
                  <h3 className="text-lg font-bold group-hover:text-accent">{b.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{tr(b.address, locale)}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="chip">{t('home.zonesCount', { count: bz.length })}</span>
                    <span className="chip">{b.workHours}</span>
                    {from !== null && <span className="chip border-accent/40 text-accent">{t('home.fromPrice', { price: formatSum(from, sum) })}</span>}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {promos.length > 0 && (
        <section className="wrap py-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-3xl font-bold">{t('home.promosTitle')}</h2>
            <Link href="/promotions" className="btn">{t('home.allPromos')}</Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {promos.map(p => <PromoCard key={p.id} p={p} locale={locale} branch={branches.find(b => b.id === p.branchId)?.name} />)}
          </div>
        </section>
      )}

      {settings.showMap && branches.some(b => b.lat !== null) && (
        <section id="xarita" className="wrap scroll-mt-20 py-16">
          <h2 className="text-3xl font-bold">{t('home.mapTitle')}</h2>
          <p className="mt-2 text-muted">{t('home.mapLead')}</p>
          <div className="card mt-6 h-[420px] overflow-hidden">
            <BranchMapLoader points={branches.filter(b => b.lat !== null && b.lng !== null).map(b => ({ name: b.name, lat: b.lat!, lng: b.lng!, href: `/${locale}/branches/${b.slug}`, address: tr(b.address, locale) }))} />
          </div>
        </section>
      )}
    </>
  );
}
