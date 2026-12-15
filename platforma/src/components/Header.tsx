import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import type { Settings } from '@/lib/types';
import { LangSwitcher } from './LangSwitcher';
import { SearchButton } from './Search';

export function Logo({ settings }: { settings: Settings }) {
  if (settings.logoUrl) return <img src={settings.logoUrl} alt={settings.siteName} className="h-8 w-auto" />;
  const [a, b] = settings.siteName.split('.');
  return <span className="text-lg font-extrabold tracking-tight">{a}{b !== undefined && <span className="text-accent">.{b}</span>}</span>;
}

export async function Header({ settings }: { settings: Settings }) {
  const t = await getTranslations('nav');
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="wrap flex h-16 items-center gap-3">
        <Link href="/" className="mr-auto flex items-center gap-2" aria-label={t('home')}><Logo settings={settings} /></Link>
        <nav aria-label={t('menu')} className="hidden items-center gap-1 sm:flex">
          <Link href="/#filiallar" className="rounded-md px-3 py-2 text-sm text-muted hover:text-ink">{t('branches')}</Link>
          <Link href="/promotions" className="rounded-md px-3 py-2 text-sm text-muted hover:text-ink">{t('promotions')}</Link>
          {settings.showMap && <Link href="/#xarita" className="rounded-md px-3 py-2 text-sm text-muted hover:text-ink">{t('map')}</Link>}
        </nav>
        <SearchButton />
        <LangSwitcher />
      </div>
      <nav aria-label={t('menu')} className="wrap flex gap-1 overflow-x-auto pb-2 sm:hidden">
        <Link href="/#filiallar" className="chip">{t('branches')}</Link>
        <Link href="/promotions" className="chip">{t('promotions')}</Link>
        {settings.showMap && <Link href="/#xarita" className="chip">{t('map')}</Link>}
      </nav>
    </header>
  );
}
