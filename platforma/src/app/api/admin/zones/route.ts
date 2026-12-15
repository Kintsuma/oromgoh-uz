import type { NextRequest } from 'next/server';
import { assertBranch, handle, json, notFound, requireUser, refreshSite } from '@/lib/api';
import { zoneSlug } from '@/lib/admin-ops';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { zoneSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';

export const GET = handle(async (req: NextRequest) => {
  const u = await requireUser(req), r = await getRepo();
  const want = req.nextUrl.searchParams.get('branchId') || undefined;
  if (u.role !== 'SUPER_ADMIN') { if (want) assertBranch(u, want); return json({ items: u.branchId ? await r.listZones({ branchId: u.branchId }) : [] }); }
  return json({ items: await r.listZones(want ? { branchId: want } : undefined) });
});

export const POST = handle(async (req: NextRequest) => {
  const u = await requireUser(req), r = await getRepo();
  const d = zoneSchema.parse(await req.json());
  assertBranch(u, d.branchId);
  if (!(await r.getBranch(d.branchId))) throw notFound('Filial topilmadi');
  const slug = await zoneSlug(r, d.branchId, d.name, d.slug);
  const z = await r.createZone({ ...d, slug, image: d.image ?? null });
  log.info('zone.created', { user: u.id, id: z.id, branch: z.branchId });
  refreshSite();
  return json({ item: z }, 201);
});
