// API yordamchilari: JSON javoblar, HTTP kodlar, sessiya va rol tekshiruvi (serverda) — TZ 4.2.5, 4.1.6.1
import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { SESSION_COOKIE, verifySession } from './auth';
import { getRepo } from './data';
import { ConflictError, NotFoundError } from './data/repo';
import { log } from './log';
import type { PublicUser, User } from './types';

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export const unauthorized = () => new HttpError(401, 'unauthorized', 'Avval tizimga kiring');
export const forbidden = (m = "Bu amal uchun huquqingiz yo'q") => new HttpError(403, 'forbidden', m);
export const notFound = (m = 'Topilmadi') => new HttpError(404, 'not_found', m);
export const badRequest = (m: string) => new HttpError(400, 'bad_request', m);

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

export function handle<A extends unknown[]>(fn: (req: NextRequest, ...a: A) => Promise<Response>) {
  return async (req: NextRequest, ...a: A): Promise<Response> => {
    try { return await fn(req, ...a); }
    catch (e) {
      if (e instanceof HttpError) return json({ error: e.code, message: e.message }, e.status);
      if (e instanceof ZodError) return json({ error: 'validation', message: "Ma'lumot noto'g'ri to'ldirilgan", issues: e.issues.map(i => ({ path: i.path.join('.'), message: i.message })) }, 400);
      if (e instanceof ConflictError) return json({ error: 'conflict', message: 'Bunday nom yoki manzil (slug) allaqachon mavjud', field: e.message }, 409);
      if (e instanceof NotFoundError) return json({ error: 'not_found', message: 'Topilmadi' }, 404);
      if (e instanceof SyntaxError) return json({ error: 'bad_json', message: "So'rov JSON formatida emas" }, 400);
      log.error('api.unhandled', { path: req.nextUrl.pathname, err: String(e) });
      return json({ error: 'server', message: 'Serverda xato yuz berdi' }, 500);
    }
  };
}

/** Sessiyani tekshiradi va foydalanuvchini bazadan qayta o'qiydi (rol o'zgargan bo'lsa ham to'g'ri ishlaydi). */
export async function requireUser(req: NextRequest): Promise<User> {
  const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (!s) throw unauthorized();
  const u = await (await getRepo()).getUser(s.sub);
  if (!u) throw unauthorized();
  return u;
}
export async function requireSuper(req: NextRequest): Promise<User> {
  const u = await requireUser(req);
  if (u.role !== 'SUPER_ADMIN') throw forbidden('Faqat bosh administrator uchun');
  return u;
}
/** Filial administratori faqat o'z filiali bilan ishlaydi */
export function assertBranch(u: User, branchId: string | null | undefined) {
  if (u.role === 'SUPER_ADMIN') return;
  if (!u.branchId || branchId !== u.branchId) throw forbidden("Faqat o'z filialingiz ma'lumotini boshqarishingiz mumkin");
}
export const publicUser = ({ passwordHash: _p, ...u }: User): PublicUser => u;

/** Kontent o'zgarganda ommaviy sahifalar keshini yangilaydi — saytda darhol ko'rinadi */
export function refreshSite() {
  try { revalidatePath('/', 'layout'); } catch (e) { log.warn('cache.revalidate_failed', { err: String(e) }); }
}
