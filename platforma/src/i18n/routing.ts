import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';
import { LOCALES, DEFAULT_LOCALE } from '@/lib/types';

// Til sahifa manzilida aks etadi: /uz, /ru, /en (TZ 4.1.7)
export const routing = defineRouting({ locales: [...LOCALES], defaultLocale: DEFAULT_LOCALE, localePrefix: 'always' });
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
