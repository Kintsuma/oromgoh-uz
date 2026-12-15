// Sessiya: imzolangan JWT (jose, HS256), httpOnly cookie, 7 kun (TZ 4.1.6.1)
import { SignJWT, jwtVerify } from 'jose';
import type { Role } from './types';

export const SESSION_COOKIE = 'og_session';
export const SESSION_TTL_SEC = 7 * 24 * 3600;
const DEV_SECRET = 'dev-only-secret-change-me-dev-only-secret-change-me';
const WEAK = new Set([DEV_SECRET, 'change-me', 'changeme', 'secret', 'please-change-this-to-a-long-random-string']);

export type Session = { sub: string; role: Role; branchId: string | null; name: string };

export function authSecret(): Uint8Array {
  const s = process.env.AUTH_SECRET;
  const prod = process.env.NODE_ENV === 'production' && process.env.ALLOW_DEV_SECRET !== '1';
  if (!s || s.length < 32 || WEAK.has(s)) {
    if (prod) throw new Error('AUTH_SECRET kuchli tasodifiy qiymat (kamida 32 belgi) bo‘lishi shart');
    return new TextEncoder().encode(DEV_SECRET);
  }
  return new TextEncoder().encode(s);
}

export async function signSession(s: Session): Promise<string> {
  return new SignJWT({ role: s.role, branchId: s.branchId, name: s.name })
    .setProtectedHeader({ alg: 'HS256' }).setSubject(s.sub).setIssuedAt().setExpirationTime(`${SESSION_TTL_SEC}s`).sign(authSecret());
}

export async function verifySession(token: string | undefined | null): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, authSecret(), { algorithms: ['HS256'] });
    if (!payload.sub) return null;
    return { sub: payload.sub, role: payload.role as Role, branchId: (payload.branchId as string | null) ?? null, name: String(payload.name ?? '') };
  } catch { return null; }
}

export function cookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_INSECURE !== '1', sameSite: 'lax' as const, path: '/', maxAge: SESSION_TTL_SEC };
}
