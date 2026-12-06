import { auth } from '@/lib/auth/middleware';

export default auth;

export const config = {
  matcher: [
    '/admin/:path*',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
  ],
};