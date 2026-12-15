import type { NextRequest } from 'next/server';
import { handle, json, requireSuper, refreshSite } from '@/lib/api';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { settingsSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';

export const GET = handle(async (req: NextRequest) => { await requireSuper(req); return json({ item: await (await getRepo()).getSettings() }); });
export const POST = handle(async (req: NextRequest) => {
  const u = await requireSuper(req), r = await getRepo();
  const d = settingsSchema.parse(await req.json());
  const s = await r.saveSettings({ ...d, logoUrl: d.logoUrl ?? null, faviconUrl: d.faviconUrl ?? null, telegram: d.telegram ?? null, instagram: d.instagram ?? null, bookingBot: d.bookingBot ?? null });
  log.info('settings.saved', { user: u.id });
  refreshSite();
  return json({ item: s });
});
