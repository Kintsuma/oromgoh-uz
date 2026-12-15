import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import type { Locale, Promotion } from '@/lib/types';
import { tr } from '@/lib/util';

export function promoDates(p: Promotion, locale: Locale, t: (k: string, v?: Record<string, string>) => string) {
  const f = (d: string) => new Date(d).toLocaleDateString(locale === 'uz' ? 'uz-Latn-UZ' : locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Tashkent' });
  if (p.endsAt) return t('until', { date: f(p.endsAt) });
  if (p.startsAt) return t('from', { date: f(p.startsAt) });
  return t('always');
}

export function PromoCard({ p, locale, branch }: { p: Promotion; locale: Locale; branch?: string }) {
  const t = useTranslations('promo'), tt = useTranslations('promoType');
  const badge = tr(p.badge, locale);
  return (
    <Link href={`/promotions/${p.slug}`} className={`card group flex flex-col overflow-hidden transition hover:border-accent ${p.isFeatured ? 'border-accent/70 sm:col-span-2 lg:col-span-1' : ''}`}>
      <div className="relative aspect-[16/9] overflow-hidden bg-line">
        {p.image && <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
        {badge && <span className="absolute left-3 top-3 rounded-md bg-accent px-2 py-1 font-mono text-xs font-semibold text-bg">{badge}</span>}
        {p.isFeatured && <span className="absolute right-3 top-3 rounded-md border border-accent bg-bg/80 px-2 py-1 font-mono text-[11px] uppercase text-accent">★ {t('featured')}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <span className="font-mono text-xs uppercase tracking-wider text-muted">{tt(p.type)}{branch ? ` · ${branch}` : ''}</span>
        <h3 className="mt-1 text-lg font-bold group-hover:text-accent">{tr(p.title, locale)}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{tr(p.body, locale)}</p>
        <p className="mt-auto pt-3 font-mono text-xs text-ink/70">{promoDates(p, locale, t)}</p>
      </div>
    </Link>
  );
}
