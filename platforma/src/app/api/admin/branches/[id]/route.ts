import type { NextRequest } from 'next/server';
import { assertBranch, handle, json, notFound, requireSuper, requireUser, refreshSite } from '@/lib/api';
import { prepareBranch } from '@/lib/admin-ops';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { branchSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';
type C = { params: { id: string } };

export const GET = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const b = await r.getBranch(params.id);
  if (!b) throw notFound();
  assertBranch(u, b.id);
  return json({ item: b });
});

export const PUT = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireUser(req), r = await getRepo();
  const cur = await r.getBranch(params.id);
  if (!cur) throw notFound();
  assertBranch(u, cur.id);
  const d = branchSchema.parse(await req.json());
  const next = await prepareBranch(r, d, cur.id);
  // Filial administratori aloqa ma'lumotlarini tahrirlaydi; slug, faollik va tartibni faqat bosh administrator o'zgartiradi
  if (u.role !== 'SUPER_ADMIN') { next.slug = cur.slug; next.isActive = cur.isActive; next.sortOrder = cur.sortOrder; }
  const b = await r.updateBranch(cur.id, next);
  log.info('branch.updated', { user: u.id, id: b.id });
  refreshSite();
  return json({ item: b });
});

export const DELETE = handle(async (req: NextRequest, { params }: C) => {
  const u = await requireSuper(req), r = await getRepo();
  if (!(await r.getBranch(params.id))) throw notFound();
  await r.deleteBranch(params.id);
  log.info('branch.deleted', { user: u.id, id: params.id });
  refreshSite();
  return json({ ok: true });
});
