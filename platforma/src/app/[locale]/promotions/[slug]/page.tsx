import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { safeRead } from '@/lib/data';
import type { Locale, Promotion } from '@/lib/types';
import { promoVisible, tr } from '@/lib/util';
import { promoDates } from '@/components/PromoCard';
import { Share } from '@/components/Share';
import { DataDown } from '@/components/DataDown';

type P = { params: { locale: Locale; slug: string } };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { data: p } = await safeRead(r => r.getPromotionBySlug(params.slug), null as Promotion | null);
  if (!p || !promoVisible(p)) return {};
  const title = tr(p.title, params.locale);
  return { title, description: tr(p.body, params.locale).slice(0, 160), openGraph: { title, images: p.image ? [p.image] : [] } };
}

export default async function PromoPage({ params }: P) {
  const { locale } = params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { data, error } = await safeRead(async r => {
    const p = await r.getPromotionBySlug(params.slug);
    if (!p || !promoVisible(p)) return null;
    const b = p.branchId ? await r.getBranch(p.branchId) : null;
    return { p, b: b && b.isActive ? b : null };
  }, null);
  if (error) return <DataDown />;
  if (!data) notFound();
  const { p, b } = data;
  const title = tr(p.title, locale), badge = tr(p.badge, locale), linkText = tr(p.linkText, locale);
  return (
    <article className="wrap max-w-4xl py-12">
      <nav className="font-mono text-xs text-muted"><Link href="/promotions" className="hover:text-accent">← {t('promo.back')}</Link></nav>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="chip text-accent">{t(`promoType.${p.type}`)}</span>
        {badge && <span className="rounded-md bg-accent px-2 py-0.5 font-mono text-xs font-semibold text-bg">{badge}</span>}
        {p.isFeatured && <span className="chip border-accent/60 text-accent">★ {t('promo.featured')}</span>}
      </div>
      <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{title}</h1>
      <p className="mt-3 font-mono text-sm text-muted">{promoDates(p, locale, (k, v) => t(`promo.${k}`, v))}{b ? ` · ${t('promo.branch')}: ` : ''}{b && <Link className="text-ink hover:text-accent" href={`/branches/${b.slug}`}>{b.name}</Link>}</p>
      {p.image && <img src={p.image} alt="" className="mt-8 aspect-[16/9] w-full rounded-lg border border-line object-cover" />}
      <div className="mt-8 max-w-prose whitespace-pre-line text-lg leading-relaxed text-ink/90">{tr(p.body, locale)}</div>
      {p.linkUrl && <a className="btn btn-accent mt-8" href={p.linkUrl} target="_blank" rel="noopener">{linkText || p.linkUrl}</a>}
      <div className="mt-10 border-t border-line pt-6"><p className="label">{t('promo.share')}</p><Share title={title} /></div>
    </article>
  );
}

export function generateStaticParams() { return []; }
