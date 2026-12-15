import { useTranslations } from 'next-intl';
export function DataDown() {
  const t = useTranslations('errors');
  return <div role="alert" className="wrap mt-4"><p className="rounded-md border border-warn/60 bg-warn/10 px-4 py-3 text-sm text-warn">{t('dataDown')}</p></div>;
}
