import type { NextRequest } from 'next/server';
import { assertBranch, handle, json, requireUser, refreshSite } from '@/lib/api';
import { promoSlug } from '@/lib/admin-ops';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { promotionSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';

export const GET = handle(async (req: NextRequest) => {
  const u = await requireUser(req), r = await getRepo();
  if (u.role === 'SUPER_ADMIN') return json({ items: await r.listPromotions() });
  return json({ items: u.branchId ? await r.listPromotions({ branchId: u.branchId }) : [] });
});

export const POST = handle(async (req: NextRequest) => {
  const u = await requireUser(req), r = await getRepo();
  const d = promotionSchema.parse(await req.json());
  // Filial administratori aksiyani faqat o'z filiali doirasida e'lon qiladi
  if (u.role !== 'SUPER_ADMIN') assertBranch(u, d.branchId);
  const slug = await promoSlug(r, d.title.uz, d.slug);
  const p = await r.createPromotion({ ...d, slug, image: d.image ?? null, startsAt: d.startsAt ?? null, endsAt: d.endsAt ?? null, linkUrl: d.linkUrl ?? null, linkText: d.linkText ?? null, branchId: d.branchId ?? null });
  log.info('promotion.created', { user: u.id, id: p.id });
  refreshSite();
  return json({ item: p }, 201);
});
