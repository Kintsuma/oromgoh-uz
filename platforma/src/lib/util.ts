// Umumiy yordamchi funksiyalar (TZ 4.3.1 — matematik ta'minot)
import type { L10n, Locale } from './types';

/** Tarjimasi bo'lmagan maydon o'zbekchaga qaytariladi; bo'sh matn ko'rsatilmaydi. */
export function tr(v: L10n | null | undefined, locale: Locale): string {
  if (!v) return '';
  const s = (v[locale] ?? '').trim();
  return s || (v.uz ?? '').trim();
}

/** Narx: butun so'm, mingliklar bo'sh joy bilan: 1 250 000 so'm */
export function formatSum(n: number | null | undefined, unit = "so'm"): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return unit ? `${s} ${unit}` : s;
}

/** Telefon: +998 90 123 45 67 ko'rinishida */
export function formatPhone(p: string): string {
  const d = p.replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('998')) return `+998 ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10, 12)}`;
  if (d.length === 9) return `+998 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5, 7)} ${d.slice(7, 9)}`;
  return p.trim();
}
export const telHref = (p: string) => 'tel:+' + p.replace(/\D/g, '').replace(/^(?!998)(\d{9})$/, '998$1');

/** @nom, t.me/nom, https://t.me/nom, telegram.me/nom — hammasi https://t.me/nom ga aylanadi (TZ 4.2.2). */
export function telegramUrl(v: string | null | undefined): string | null {
  if (!v) return null;
  const s = v.trim();
  if (!s) return null;
  const m = s.match(/^(?:https?:\/\/)?(?:www\.)?(?:t|telegram)\.(?:me|dog)\/([A-Za-z0-9_+/?=&-]+)/i);
  if (m) return `https://t.me/${m[1]}`;
  const h = s.replace(/^@/, '');
  if (/^[A-Za-z0-9_]{3,64}$/.test(h)) return `https://t.me/${h}`;
  return null;
}
export function telegramHandle(v: string | null | undefined): string | null {
  const u = telegramUrl(v);
  return u ? '@' + u.replace('https://t.me/', '').split(/[/?]/)[0] : null;
}
export function instagramUrl(v: string | null | undefined): string | null {
  if (!v) return null;
  const s = v.trim().replace(/^@/, '');
  const m = s.match(/instagram\.com\/([A-Za-z0-9_.]+)/i);
  const h = m ? m[1] : s;
  return h && /^[A-Za-z0-9_.]{1,30}$/.test(h) ? `https://instagram.com/${h}` : null;
}

/** Haversine formulasi bilan masofa, km */
export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371.0088, rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(lat2 - lat1), dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}
/** 1 km dan kam — metrda, aks holda km da */
export function formatDistance(km: number, units: { km: string; m: string }): string {
  if (km < 1) return `${Math.round(km * 1000)} ${units.m}`;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} ${units.km}`;
}

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h'
};
/** Slug: lotin harflari va tire */
export function slugify(input: string): string {
  const s = input.toLowerCase().split('').map(ch => TRANSLIT[ch] ?? ch).join('')
    .replace(/[ʻʼ'`‘’]/g, '').normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  return s || 'item';
}
/** Takrorlansa -2, -3 ... qo'shib noyoblashtiradi */
export function uniqueSlug(base: string, taken: Iterable<string>): string {
  const set = new Set(taken), b = slugify(base);
  if (!set.has(b)) return b;
  for (let i = 2; ; i++) if (!set.has(`${b}-${i}`)) return `${b}-${i}`;
}

/** Xarita havolasi yoki "41.6, 70.0" matnidan koordinatalarni ajratadi (TZ 4.2.4.2) */
export function parseCoords(input: string | null | undefined): { lat: number; lng: number } | null {
  if (!input) return null;
  const s = decodeURIComponent(input);
  const ok = (lat: number, lng: number) => Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
  // Yandex: ll=lng,lat yoki pt=lng,lat
  let m = s.match(/[?&](?:ll|pt|whatshere%5Bpoint%5D|whatshere\[point\])=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (m && /yandex/.test(s)) return ok(+m[2]!, +m[1]!);
  // Google: @lat,lng yoki q=lat,lng yoki !3dlat!4dlng
  m = s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  if (m) return ok(+m[1]!, +m[2]!);
  m = s.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (m) return ok(+m[1]!, +m[2]!);
  m = s.match(/[?&](?:q|query|ll|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
  if (m) return ok(+m[1]!, +m[2]!);
  m = s.trim().match(/^(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)$/);
  if (m) return ok(+m[1]!, +m[2]!);
  return null;
}

/** Aksiya hozir ko'rinadimi: faol va muddati o'tmagan */
export function promoVisible(p: { isActive: boolean; endsAt: string | null; startsAt?: string | null }, now = new Date()): boolean {
  if (!p.isActive) return false;
  if (p.endsAt && new Date(p.endsAt).getTime() < now.getTime()) return false;
  return true;
}

export function isLocale(x: string | undefined | null): x is Locale {
  return x === 'uz' || x === 'ru' || x === 'en';
}
