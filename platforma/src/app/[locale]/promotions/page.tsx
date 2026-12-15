import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { safeRead } from '@/lib/data';
import type { Locale } from '@/lib/types';
import { promoVisible } from '@/lib/util';
import { PromoCard } from '@/components/PromoCard';
import { DataDown } from '@/components/DataDown';

export async function generateMetadata({ params }: { params: { locale: Locale } }): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'promo' });
  return { title: t('title') };
}

export default async function Promotions({ params }: { params: { locale: Locale } }) {
  setRequestLocale(params.locale);
  const t = await getTranslations('promo');
  const { data, error } = await safeRead(async r => ({ promos: await r.listPromotions(), branches: await r.listBranches({ activeOnly: true }) }), { promos: [], branches: [] });
  const ids = new Set(data.branches.map(b => b.id));
  // muddati o'tgan va faol bo'lmaganlar ko'rsatilmaydi; tanlanganlar birinchi
  const list = data.promos.filter(p => promoVisible(p) && (!p.branchId || ids.has(p.branchId)));
  return (
    <section className="wrap py-14">
      {error && <DataDown />}
      <h1 className="text-4xl font-extrabold">{t('title')}</h1>
      <p className="mt-2 text-muted">{t('lead')}</p>
      {list.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map(p => <PromoCard key={p.id} p={p} locale={params.locale} branch={data.branches.find(b => b.id === p.branchId)?.name} />)}
        </div>
      ) : <p className="mt-8 text-muted">{t('empty')}</p>}
    </section>
  );
}
