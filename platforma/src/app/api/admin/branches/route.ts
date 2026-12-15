import type { NextRequest } from 'next/server';
import { handle, json, requireSuper, requireUser, refreshSite } from '@/lib/api';
import { prepareBranch } from '@/lib/admin-ops';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { branchSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';

export const GET = handle(async (req: NextRequest) => {
  const u = await requireUser(req), r = await getRepo();
  const all = await r.listBranches();
  return json({ items: u.role === 'SUPER_ADMIN' ? all : all.filter(b => b.id === u.branchId) });
});

export const POST = handle(async (req: NextRequest) => {
  const u = await requireSuper(req), r = await getRepo();
  const d = branchSchema.parse(await req.json());
  const b = await r.createBranch(await prepareBranch(r, d));
  log.info('branch.created', { user: u.id, id: b.id });
  refreshSite();
  return json({ item: b }, 201);
});
