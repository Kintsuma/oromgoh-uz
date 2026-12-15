import { json } from '@/lib/api';
import { SESSION_COOKIE, cookieOptions } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function POST() {
  const res = json({ ok: true });
  res.cookies.set(SESSION_COOKIE, '', { ...cookieOptions(), maxAge: 0 });
  return res;
}
