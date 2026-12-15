import bcrypt from 'bcryptjs';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { handle, json, publicUser } from '@/lib/api';
import { SESSION_COOKIE, cookieOptions, signSession } from '@/lib/auth';
import { getRepo } from '@/lib/data';
import { log } from '@/lib/log';

export const dynamic = 'force-dynamic';
const body = z.object({ email: z.string().trim().toLowerCase().max(120), password: z.string().max(128) });
// Oddiy himoya: bir IP dan 15 daqiqada 10 tadan ortiq noto'g'ri urinish bo'lsa vaqtincha bloklanadi
const fails = new Map<string, { n: number; until: number }>();
const DUMMY = bcrypt.hashSync('timing-dummy', 10);

export const POST = handle(async (req: NextRequest) => {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.ip || 'local';
  const f = fails.get(ip);
  if (f && f.n >= 10 && f.until > Date.now()) {
    log.warn('auth.login_blocked', { ip });
    return json({ error: 'too_many', message: "Juda ko'p urinish. 15 daqiqadan so'ng qayta urinib ko'ring." }, 429);
  }
  const { email, password } = body.parse(await req.json());
  const u = await (await getRepo()).getUserByEmail(email);
  const ok = await bcrypt.compare(password, u?.passwordHash ?? DUMMY);
  if (!u || !ok) {
    const cur = f && f.until > Date.now() ? f : { n: 0, until: Date.now() + 15 * 60_000 };
    fails.set(ip, { n: cur.n + 1, until: cur.until });
    log.warn('auth.login_failed', { email, ip });
    return json({ error: 'invalid_credentials', message: "Elektron pochta yoki parol noto'g'ri" }, 401);
  }
  fails.delete(ip);
  log.info('auth.login_ok', { user: u.id, role: u.role, ip });
  const res = json({ user: publicUser(u) });
  res.cookies.set(SESSION_COOKIE, await signSession({ sub: u.id, role: u.role, branchId: u.branchId, name: u.name }), cookieOptions());
  return res;
});
