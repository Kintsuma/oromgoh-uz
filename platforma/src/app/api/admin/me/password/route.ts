import bcrypt from 'bcryptjs';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { badRequest, handle, json, requireUser } from '@/lib/api';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';
import { password } from '@/lib/schemas';
export const dynamic = 'force-dynamic';
export const POST = handle(async (req: NextRequest) => {
  const u = await requireUser(req);
  const b = z.object({ current: z.string().max(128), next: password }).parse(await req.json());
  if (!(await bcrypt.compare(b.current, u.passwordHash))) throw badRequest("Joriy parol noto'g'ri");
  if (b.current === b.next) throw badRequest("Yangi parol eskisidan farq qilishi kerak");
  await (await getRepo()).updateUser(u.id, { passwordHash: await bcrypt.hash(b.next, 10), mustChangePassword: false });
  log.info('auth.password_changed', { user: u.id });
  return json({ ok: true });
});
