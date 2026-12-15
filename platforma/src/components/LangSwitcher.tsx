'use client';
import { useLocale, useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import { usePathname, useRouter } from '@/i18n/routing';
import { LOCALES } from '@/lib/types';

export function LangSwitcher() {
  const locale = useLocale(), router = useRouter(), pathname = usePathname(), params = useParams(), t = useTranslations('nav');
  return (
    <div role="group" aria-label={t('language')} className="flex overflow-hidden rounded-md border border-line font-mono text-xs">
      {LOCALES.map(l => (
        <button key={l} type="button" aria-pressed={l === locale} lang={l}
          onClick={() => router.replace({ pathname, params } as never, { locale: l })}
          className={`px-2.5 py-1.5 uppercase ${l === locale ? 'bg-accent text-bg' : 'text-muted hover:text-ink'}`}>{l}</button>
      ))}
    </div>
  );
}
