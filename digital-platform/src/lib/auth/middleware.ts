import { authConfig } from '@/lib/auth/config';
import NextAuth from 'next-auth';

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isOnAdmin = req.nextUrl.pathname.startsWith('/admin');
  const isOnAuth = req.nextUrl.pathname.startsWith('/login') ||
                   req.nextUrl.pathname.startsWith('/register') ||
                   req.nextUrl.pathname.startsWith('/forgot-password') ||
                   req.nextUrl.pathname.startsWith('/reset-password');

  if (isOnAdmin) {
    if (!isLoggedIn) {
      return Response.redirect(new URL('/login', req.nextUrl));
    }
    const userRole = (req.auth?.user as any)?.role;
    if (!['ADMIN', 'MODERATOR', 'CONTENT_EDITOR'].includes(userRole)) {
      return Response.redirect(new URL('/', req.nextUrl));
    }
  }

  if (isOnAuth && isLoggedIn) {
    return Response.redirect(new URL('/', req.nextUrl));
  }
});

export const config = {
  matcher: [
    '/admin/:path*',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
  ],
};