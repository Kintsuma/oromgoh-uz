import bcrypt from 'bcryptjs';
import type { NextRequest } from 'next/server';
import { badRequest, handle, json, notFound, publicUser, requireSuper } from '@/lib/api';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { userUpdateSchema } from '@/lib/schemas';
import type { User } from '@/lib/types';
export const dynamic = 'force-dynamic';
type C = { params: { id: string } };

export const PUT = handle(async (req: NextRequest, { params }: C) => {
  const me = await requireSuper(req), r = await getRepo();
  const cur = await r.getUser(params.id);
  if (!cur) throw notFound();
  const d = userUpdateSchema.parse(await req.json());
  const role = d.role ?? cur.role, branchId = role === 'SUPER_ADMIN' ? null : (d.branchId !== undefined ? d.branchId : cur.branchId);
  if (role === 'BRANCH_ADMIN' && !branchId) throw badRequest('Filial administratoriga filial biriktiring');
  if (branchId && !(await r.getBranch(branchId))) throw badRequest('Filial topilmadi');
  if (cur.role === 'SUPER_ADMIN' && role !== 'SUPER_ADMIN' && (await r.listUsers()).filter(u => u.role === 'SUPER_ADMIN').length <= 1) throw badRequest("Oxirgi bosh administratorning rolini o'zgartirib bo'lmaydi");
  const patch: Partial<Omit<User, 'id'>> = { role, branchId, ...(d.email && { email: d.email }), ...(d.name && { name: d.name }) };
  if (d.password) { patch.passwordHash = await bcrypt.hash(d.password, 10); patch.mustChangePassword = cur.id !== me.id; }
  const u = await r.updateUser(cur.id, patch);
  log.info('user.updated', { by: me.id, id: u.id, password: Boolean(d.password) });
  return json({ item: publicUser(u) });
});

export const DELETE = handle(async (req: NextRequest, { params }: C) => {
  const me = await requireSuper(req), r = await getRepo();
  const cur = await r.getUser(params.id);
  if (!cur) throw notFound();
  if (cur.id === me.id) throw badRequest("O'zingizni o'chira olmaysiz");
  await r.deleteUser(cur.id);
  log.info('user.deleted', { by: me.id, id: cur.id });
  return json({ ok: true });
});
