// Domen turlari: ikkala ma'lumot provayderi (PostgreSQL va namuna) shu turlarni qaytaradi.

export const LOCALES = ['uz', 'ru', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'uz';

/** Uch tilli matn. O'zbekcha majburiy, qolganlari bo'sh bo'lsa o'zbekchaga qaytariladi (TZ 4.1.7, 4.2.1.5). */
export type L10n = { uz: string; ru?: string; en?: string };

export const ROLES = ['SUPER_ADMIN', 'BRANCH_ADMIN'] as const;
export type Role = (typeof ROLES)[number];

export const ZONE_TYPES = ['STANDARD', 'FAMILY', 'LUXE', 'VILLA', 'TOPCHAN', 'CUSTOM'] as const;
export type ZoneType = (typeof ZONE_TYPES)[number];

export const PROMO_TYPES = ['EVENT', 'DISCOUNT', 'PACKAGE', 'NEWS'] as const;
export type PromoType = (typeof PROMO_TYPES)[number];

/** Joy jihozlari jadvali (TZ dagi "jihoz xarakteristikalari" — oromgoh uchun moslangan). */
export const SPEC_KEYS = ['area', 'capacity', 'beds', 'view', 'bathroom', 'climate', 'tv', 'internet', 'kitchen', 'terrace'] as const;
export type SpecKey = (typeof SPEC_KEYS)[number];
export type Specs = Partial<Record<SpecKey, L10n>>;
export type ExtraSpec = { label: L10n; value: L10n };

/** Narx paketlari (TZ 4.2.1.2): 1, 3, 5, 7 kecha, kunduzgi tashrif, dam olish kunlari paketi. */
export const PRICE_KEYS = ['price1', 'price3', 'price5', 'price7', 'priceDay', 'priceWeekend'] as const;
export type PriceKey = (typeof PRICE_KEYS)[number];

export type Branch = {
  id: string;
  slug: string;
  name: string;
  address: L10n;
  landmark: L10n;
  description: L10n;
  phone: string;
  telegram: string | null;
  bookingBot: string | null;
  yandexMapUrl: string | null;
  googleMapUrl: string | null;
  lat: number | null;
  lng: number | null;
  workHours: string;
  image: string | null;
  gallery: string[];
  isActive: boolean;
  sortOrder: number;
};

export type Zone = {
  id: string;
  branchId: string;
  slug: string;
  type: ZoneType;
  name: string;
  description: L10n;
  unitCount: number;
  price1: number | null;
  price3: number | null;
  price5: number | null;
  price7: number | null;
  priceDay: number | null;
  priceWeekend: number | null;
  specs: Specs;
  extraSpecs: ExtraSpec[];
  image: string | null;
  gallery: string[];
  sortOrder: number;
};

export type Promotion = {
  id: string;
  slug: string;
  type: PromoType;
  title: L10n;
  badge: L10n;
  body: L10n;
  image: string | null;
  startsAt: string | null; // ISO
  endsAt: string | null; // ISO
  isFeatured: boolean;
  isActive: boolean;
  linkUrl: string | null;
  linkText: L10n | null;
  branchId: string | null;
};

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: Role;
  branchId: string | null;
  mustChangePassword: boolean;
};
export type PublicUser = Omit<User, 'passwordHash'>;

export type Settings = {
  siteName: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  footer: L10n;
  phone: string;
  telegram: string | null;
  instagram: string | null;
  bookingBot: string | null;
  showMap: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  siteName: 'Oromgoh.uz',
  logoUrl: null,
  faviconUrl: null,
  footer: { uz: "Oromgoh.uz — O'zbekiston tog'laridagi dam olish maskanlari tarmog'i", ru: 'Oromgoh.uz — сеть мест отдыха в горах Узбекистана', en: 'Oromgoh.uz — a network of mountain resorts in Uzbekistan' },
  phone: '+998 71 200 00 00',
  telegram: '@oromgoh_uz',
  instagram: 'oromgoh.uz',
  bookingBot: '@oromgoh_bron_bot',
  showMap: true
};
