// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const accessToken = request.cookies.get('access_token')?.value;
  const isAttendantRoute = request.nextUrl.pathname.startsWith('/attendant');
  const isLoginPage = request.nextUrl.pathname.includes('/login');

  // Redirect to login if accessing protected route without token
  if (isAttendantRoute && !isLoginPage && !accessToken) {
    return NextResponse.redirect(new URL('/attendant/login', request.url));
  }

  // Redirect to dashboard if already logged in and trying to access login
  if (isLoginPage && accessToken) {
    return NextResponse.redirect(new URL('/attendant/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/attendant/:path*'],
};
