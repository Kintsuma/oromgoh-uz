import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';
import { isLocale } from '@/lib/util';

type Msg = { [k: string]: string | Msg };
/** Tarjimasi yo'q kalit o'zbekcha matn bilan to'ldiriladi (TZ 4.2.1.5) */
function merge(base: Msg, over: Msg): Msg {
  const out: Msg = { ...base };
  for (const [k, v] of Object.entries(over)) {
    const b = base[k];
    out[k] = typeof v === 'object' && typeof b === 'object' ? merge(b, v) : (typeof v === 'string' && v.trim() === '' ? (b ?? v) : v);
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const req = await requestLocale;
  const locale = isLocale(req) ? req : routing.defaultLocale;
  const uz = (await import('../../messages/uz.json')).default as Msg;
  const own = locale === 'uz' ? uz : ((await import(`../../messages/${locale}.json`)).default as Msg);
  return { locale, messages: merge(uz, own), timeZone: 'Asia/Tashkent', onError: () => undefined, getMessageFallback: ({ key }) => key };
});
