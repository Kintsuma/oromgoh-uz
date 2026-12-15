import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { SESSION_COOKIE, verifySession } from './lib/auth';

const intl = createMiddleware(routing);

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // Boshqaruv paneli: imzolangan sessiyasiz ochilmaydi (TZ 4.1.6.1, A1)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
    if (pathname === '/admin/login') return s ? NextResponse.redirect(new URL('/admin', req.url)) : NextResponse.next();
    if (!s) { const u = new URL('/admin/login', req.url); u.searchParams.set('next', pathname); return NextResponse.redirect(u); }
    return NextResponse.next();
  }
  if (pathname.startsWith('/api/')) {
    if (pathname.startsWith('/api/admin/') && pathname !== '/api/admin/auth/login') {
      const s = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
      if (!s) return NextResponse.json({ error: 'unauthorized', message: 'Avval tizimga kiring' }, { status: 401 });
    }
    return NextResponse.next();
  }
  return intl(req);
}

export const config = {
  matcher: ['/((?!api/search|api/telegram|api/health|_next|uploads|namuna|favicon|robots|sitemap|.*\\..*).*)']
};
