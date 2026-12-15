import type { NextRequest } from 'next/server';
import { assertBranch, handle, json, notFound, requireUser, refreshSite } from '@/lib/api';
import { zoneSlug } from '@/lib/admin-ops';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { zoneSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';
type C = { params: { id: string } };

export const GET = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const z = await r.getZone(params.id);
  if (!z) throw notFound();
  assertBranch(u, z.branchId);
  return json({ item: z });
});

export const PUT = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const cur = await r.getZone(params.id);
  if (!cur) throw notFound();
  assertBranch(u, cur.branchId);
  const d = zoneSchema.parse(await req.json());
  assertBranch(u, d.branchId); // boshqa filialga ko'chirishga urinish rad etiladi
  if (!(await r.getBranch(d.branchId))) throw notFound('Filial topilmadi');
  const slug = await zoneSlug(r, d.branchId, d.name, d.slug || cur.slug, cur.id);
  const z = await r.updateZone(cur.id, { ...d, slug, image: d.image ?? null });
  log.info('zone.updated', { user: u.id, id: z.id });
  refreshSite();
  return json({ item: z });
});

export const DELETE = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const z = await r.getZone(params.id);
  if (!z) throw notFound();
  assertBranch(u, z.branchId);
  await r.deleteZone(z.id);
  log.info('zone.deleted', { user: u.id, id: z.id });
  refreshSite();
  return json({ ok: true });
});
