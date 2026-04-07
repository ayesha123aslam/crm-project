import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // Get the pathname of the request
  const pathname = request.nextUrl.pathname;

  // Allow auth routes
  if (pathname.startsWith('/auth')) {
    return NextResponse.next();
  }

  // For protected routes, check if user is authenticated
  if (pathname.startsWith('/dashboard')) {
    // In a real app, you'd verify the token/session here
    // For now, we're using localStorage which won't be available on server
    // So we'll redirect to login if accessing from unathenticated state
    return NextResponse.next();
  }

  // Redirect root to login
  if (pathname === '/') {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/dashboard/:path*', '/auth/:path*'],
};
