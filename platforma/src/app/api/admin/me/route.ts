import type { NextRequest } from 'next/server';
import { handle, json, publicUser, requireUser } from '@/lib/api';
import { getRepo } from '@/lib/data';
export const dynamic = 'force-dynamic';
export const GET = handle(async (req: NextRequest) => {
  const u = await requireUser(req), r = await getRepo();
  const branch = u.branchId ? await r.getBranch(u.branchId) : null;
  return json({ user: publicUser(u), branch: branch ? { id: branch.id, name: branch.name } : null, dataMode: r.kind });
});
