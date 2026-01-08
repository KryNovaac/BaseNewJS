/* eslint-disable @typescript-eslint/no-unused-vars */
// middleware.ts
import { NextResponse, NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing'; // pastikan file ini ada & benar
import { auth } from '@/lib/auth';

const intlMiddleware = createMiddleware(routing);

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Jalankan next-intl middleware dulu (locale detection & redirect)
  const intlResponse = intlMiddleware(request);
  if (intlResponse) return intlResponse;

  // Sekarang pathname sudah pasti berformat: /en/... atau /id/...
  const pathnameHasLocale = routing.locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  // Ambil locale dari URL (contoh: /en/admin → 'en')
  const locale = pathname.split('/')[1] || routing.defaultLocale;

  // 2. Cek session (hanya sekali, efisien)
  const session = await auth();
  const isLoggedIn = !!session?.user;

  // 3. Proteksi route yang butuh login
  const protectedPaths = ['/dashboard', '/admin'];
  const isProtectedPath = protectedPaths.some((path) =>
    pathname.startsWith(`/${locale}${path}`)
  );

  if (isProtectedPath && !isLoggedIn) {
    const signInUrl = new URL(`/${locale}/signin`, request.url);
    signInUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(signInUrl);
  }

  // 4. Admin-only route (harus login + role ADMIN)
  const isAdminPath = pathname.startsWith(`/${locale}/admin`);

  if (isAdminPath) {
    if (!isLoggedIn) {
      const signInUrl = new URL(`/${locale}/signin`, request.url);
      signInUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(signInUrl);
    }

    if (session.user.role !== 'ADMIN') {
      return NextResponse.redirect(new URL(`/${locale}`, request.url));
    }
  }

  // 5. Custom 404 → rewrite ke halaman /null (atau /not-found)
  // Daftar path yang diperbolehkan (tanpa locale)
  const allowedPaths = [
    '',
    // tambahkan sesuai kebutuhan
  ];

  const pathWithoutLocale = pathname.slice(`/${locale}`.length) || '/';
  const cleanPath = pathWithoutLocale.replace(/^\//, '');

  const isValidPath = allowedPaths.some((p) => {
    if (p === '') return cleanPath === '';
    return cleanPath === p || cleanPath.startsWith(p + '/');
  });

  // Abaikan file statis, api, _next, dll
  const isPublicFile = /\.(.*)$/.test(cleanPath) || pathname.includes('_next') || pathname.includes('api');

  if (!isPublicFile && !isValidPath) {
    // Redirect atau rewrite terserah:
    // return NextResponse.redirect(new URL(`/${locale}/not-found`, request.url));
    return NextResponse.rewrite(new URL(`/${locale}/null`, request.url));
  }

  // Kalau semua lolos → lanjut
  return NextResponse.next();
}

// Matcher: hampir semua route kecuali yang tidak perlu
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - API routes
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico, etc.
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\..*).*)',
  ],
};