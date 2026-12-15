import bcrypt from 'bcryptjs';
import type { NextRequest } from 'next/server';
import { badRequest, handle, json, publicUser, requireSuper } from '@/lib/api';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { userCreateSchema } from '@/lib/schemas';
export const dynamic = 'force-dynamic';

export const GET = handle(async (req: NextRequest) => {
  await requireSuper(req);
  return json({ items: (await (await getRepo()).listUsers()).map(publicUser) });
});

export const POST = handle(async (req: NextRequest) => {
  const me = await requireSuper(req), r = await getRepo();
  const d = userCreateSchema.parse(await req.json());
  if (d.role === 'BRANCH_ADMIN' && !d.branchId) throw badRequest('Filial administratoriga filial biriktiring');
  if (d.branchId && !(await r.getBranch(d.branchId))) throw badRequest('Filial topilmadi');
  const u = await r.createUser({ email: d.email, name: d.name, role: d.role, branchId: d.role === 'SUPER_ADMIN' ? null : d.branchId ?? null, passwordHash: await bcrypt.hash(d.password, 10), mustChangePassword: true });
  log.info('user.created', { by: me.id, id: u.id, role: u.role });
  return json({ item: publicUser(u) }, 201);
});
