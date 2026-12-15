import '@fontsource-variable/inter';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import '../globals.css';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { safeRead } from '@/lib/data';
import { DEFAULT_SETTINGS, LOCALES, type Locale } from '@/lib/types';
import { isLocale } from '@/lib/util';

// Sahifalar keshlanadi (ISR) va paneldagi har bir o'zgarishdan keyin darhol yangilanadi (revalidatePath)
export const revalidate = 30;
// Bo'sh ro'yxat: build paytida bazaga murojaat qilinmaydi, sahifa birinchi so'rovda yaratilib keshlanadi
export function generateStaticParams() { return []; }
export const viewport: Viewport = { themeColor: '#090A0F', width: 'device-width', initialScale: 1 };

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = isLocale(params.locale) ? params.locale : 'uz';
  const t = await getTranslations({ locale, namespace: 'meta' });
  const { data: s } = await safeRead(r => r.getSettings(), DEFAULT_SETTINGS);
  return {
    metadataBase: new URL(process.env.PUBLIC_URL || 'http://localhost:3000'),
    title: { default: t('title'), template: `%s — ${s.siteName}` }, description: t('description'),
    icons: s.faviconUrl ? [{ url: s.faviconUrl }] : undefined,
    alternates: { languages: Object.fromEntries(LOCALES.map(l => [l, `/${l}`])) },
    openGraph: { siteName: s.siteName, locale }
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  if (!isLocale(params.locale)) notFound();
  const locale: Locale = params.locale;
  setRequestLocale(locale);
  const messages = await getMessages();
  const { data: settings } = await safeRead(r => r.getSettings(), DEFAULT_SETTINGS);
  const t = await getTranslations('nav');
  return (
    <html lang={locale}>
      <body className="min-h-screen flex flex-col">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 btn btn-accent">{t('skip')}</a>
          <Header settings={settings} />
          <main id="main" className="flex-1">{children}</main>
          <Footer settings={settings} locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
