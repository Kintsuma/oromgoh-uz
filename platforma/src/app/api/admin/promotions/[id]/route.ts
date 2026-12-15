import type { NextRequest } from 'next/server';
import { assertBranch, handle, json, notFound, requireUser, refreshSite } from '@/lib/api';
import { promoSlug } from '@/lib/admin-ops';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { promotionSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';
type C = { params: { id: string } };

export const GET = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const p = await r.getPromotion(params.id);
  if (!p) throw notFound();
  if (u.role !== 'SUPER_ADMIN') assertBranch(u, p.branchId);
  return json({ item: p });
});

export const PUT = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const cur = await r.getPromotion(params.id);
  if (!cur) throw notFound();
  const d = promotionSchema.parse(await req.json());
  if (u.role !== 'SUPER_ADMIN') { assertBranch(u, cur.branchId); assertBranch(u, d.branchId); }
  const slug = await promoSlug(r, d.title.uz, d.slug || cur.slug, cur.id);
  const p = await r.updatePromotion(cur.id, { ...d, slug, image: d.image ?? null, startsAt: d.startsAt ?? null, endsAt: d.endsAt ?? null, linkUrl: d.linkUrl ?? null, linkText: d.linkText ?? null, branchId: d.branchId ?? null });
  log.info('promotion.updated', { user: u.id, id: p.id });
  refreshSite();
  return json({ item: p });
});

export const DELETE = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const p = await r.getPromotion(params.id);
  if (!p) throw notFound();
  if (u.role !== 'SUPER_ADMIN') assertBranch(u, p.branchId);
  await r.deletePromotion(p.id);
  log.info('promotion.deleted', { user: u.id, id: p.id });
  refreshSite();
  return json({ ok: true });
});
