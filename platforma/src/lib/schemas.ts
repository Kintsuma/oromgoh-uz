// Kiritilgan ma'lumotni tekshirish (zod). Matnlar faqat matn sifatida saqlanadi va React orqali xavfsiz chiqariladi.
import { z } from 'zod';
import { PROMO_TYPES, ROLES, SPEC_KEYS, ZONE_TYPES } from './types';

const str = (max: number) => z.string().trim().max(max);
export const l10n = (max = 2000, required = true) => z.object({
  uz: required ? str(max).min(1, "O'zbekcha matn majburiy") : str(max),
  ru: str(max).optional().default(''),
  en: str(max).optional().default('')
});
const url = z.string().trim().max(500).refine(v => v === '' || /^(https?:\/\/|\/)/.test(v), 'Havola http(s):// yoki / bilan boshlanishi kerak');
const opt = <T extends z.ZodTypeAny>(s: T) => s.nullable().optional().transform(v => (v === '' || v === undefined ? null : v));
const imgPath = opt(url);
const money = z.union([z.number().int().min(0).max(1_000_000_000), z.null()]).optional().transform(v => v ?? null);

export const branchSchema = z.object({
  name: str(120).min(2),
  slug: str(80).regex(/^[a-z0-9-]*$/, 'Faqat lotin kichik harf, raqam va tire').optional().default(''),
  address: l10n(300), landmark: l10n(300, false), description: l10n(3000, false),
  phone: str(40).min(5),
  telegram: opt(str(200)), bookingBot: opt(str(200)),
  yandexMapUrl: opt(url), googleMapUrl: opt(url),
  coords: opt(str(200)),
  lat: z.number().min(-90).max(90).nullable().optional(), lng: z.number().min(-180).max(180).nullable().optional(),
  workHours: str(60).optional().default('24/7').transform(v => v || '24/7'),
  image: imgPath, gallery: z.array(url).max(30).optional().default([]),
  isActive: z.boolean().optional().default(true), sortOrder: z.number().int().min(0).max(9999).optional().default(0)
});

export const zoneSchema = z.object({
  branchId: str(60).min(1),
  type: z.enum(ZONE_TYPES),
  name: str(80).min(1),
  slug: str(80).regex(/^[a-z0-9-]*$/).optional().default(''),
  description: l10n(3000, false),
  unitCount: z.number().int().min(0).max(10000),
  price1: money, price3: money, price5: money, price7: money, priceDay: money, priceWeekend: money,
  specs: z.record(z.enum(SPEC_KEYS), l10n(200, false)).optional().default({}),
  extraSpecs: z.array(z.object({ label: l10n(80), value: l10n(200, false) })).max(30).optional().default([]),
  image: imgPath, gallery: z.array(url).max(30).optional().default([]),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0)
});

const isoDate = z.string().trim().refine(v => v === '' || !Number.isNaN(Date.parse(v)), 'Sana noto‘g‘ri');
export const promotionSchema = z.object({
  type: z.enum(PROMO_TYPES),
  slug: str(80).regex(/^[a-z0-9-]*$/).optional().default(''),
  title: l10n(200), badge: l10n(40, false), body: l10n(5000, false),
  image: imgPath,
  startsAt: opt(isoDate), endsAt: opt(isoDate),
  isFeatured: z.boolean().optional().default(false), isActive: z.boolean().optional().default(true),
  linkUrl: opt(url), linkText: l10n(60, false).nullable().optional(),
  branchId: opt(str(60))
}).refine(p => !p.startsAt || !p.endsAt || Date.parse(p.startsAt) <= Date.parse(p.endsAt), { message: 'Tugash sanasi boshlanishdan oldin', path: ['endsAt'] });

export const password = z.string().min(10, 'Parol kamida 10 belgi').max(128)
  .refine(p => /[a-zA-Z]/.test(p) && /\d/.test(p), 'Parolda harf va raqam bo‘lsin');
export const userCreateSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120), name: str(80).min(2),
  role: z.enum(ROLES), branchId: opt(str(60)), password
});
export const userUpdateSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120).optional(), name: str(80).min(2).optional(),
  role: z.enum(ROLES).optional(), branchId: opt(str(60)), password: password.optional()
});

export const settingsSchema = z.object({
  siteName: str(80).min(1), logoUrl: imgPath, faviconUrl: imgPath, footer: l10n(500, false),
  phone: str(40), telegram: opt(str(200)), instagram: opt(str(200)), bookingBot: opt(str(200)), showMap: z.boolean()
});
