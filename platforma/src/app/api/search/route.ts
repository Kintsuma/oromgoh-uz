import type { NextRequest } from 'next/server';
import { getTranslations } from 'next-intl/server';
import { handle, json } from '@/lib/api';
import { getRepo } from '@/lib/data';
import { searchSite } from '@/lib/search';
import { isLocale } from '@/lib/util';

export const dynamic = 'force-dynamic';

export const GET = handle(async (req: NextRequest) => {
  const q = (req.nextUrl.searchParams.get('q') ?? '').slice(0, 80);
  const l = req.nextUrl.searchParams.get('locale');
  const locale = isLocale(l) ? l : 'uz';
  if (q.trim().length < 2) return json({ branches: [], zones: [], promotions: [] });
  const t = await getTranslations({ locale });
  return json(await searchSite(await getRepo(), q, locale, 5, t('units.sum'), x => t(`zoneType.${x}`)));
});
