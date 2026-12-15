import { getTranslations } from 'next-intl/server';
import type { Locale, Settings } from '@/lib/types';
import { formatPhone, instagramUrl, telHref, telegramHandle, telegramUrl, tr } from '@/lib/util';

export async function Footer({ settings, locale }: { settings: Settings; locale: Locale }) {
  const t = await getTranslations('footer');
  const tg = telegramUrl(settings.telegram), ig = instagramUrl(settings.instagram), bot = telegramUrl(settings.bookingBot);
  return (
    <footer className="mt-20 border-t border-line">
      <div className="wrap grid gap-8 py-10 sm:grid-cols-2">
        <div>
          <p className="font-bold">{settings.siteName}</p>
          <p className="mt-2 max-w-prose text-sm text-muted">{tr(settings.footer, locale)}</p>
        </div>
        <div>
          <p className="label">{t('contacts')}</p>
          <ul className="space-y-1 text-sm">
            <li><a className="mono hover:text-accent" href={telHref(settings.phone)}>{formatPhone(settings.phone)}</a></li>
            {tg && <li><a className="hover:text-accent" href={tg} target="_blank" rel="noopener">Telegram {telegramHandle(settings.telegram)}</a></li>}
            {bot && <li><a className="hover:text-accent" href={bot} target="_blank" rel="noopener">Bot {telegramHandle(settings.bookingBot)}</a></li>}
            {ig && <li><a className="hover:text-accent" href={ig} target="_blank" rel="noopener">Instagram</a></li>}
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-2 border-t border-line py-4 text-xs text-muted">
        <span>© {new Date().getFullYear()} {settings.siteName}. {t('rights')}.</span>
        <a href="/admin" className="hover:text-ink">{t('admin')}</a>
      </div>
    </footer>
  );
}
