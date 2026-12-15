import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

// Tilga mos "sahifa topilmadi" (TZ 4.1.1.4)
export default function NotFound() {
  const t = useTranslations('notFound');
  return (
    <section className="wrap py-24 text-center">
      <p className="kicker">404</p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t('title')}</h1>
      <p className="mt-3 text-muted">{t('text')}</p>
      <Link href="/" className="btn btn-accent mt-8">{t('home')}</Link>
    </section>
  );
}
