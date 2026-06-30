import { NextResponse, type NextRequest } from 'next/server';

/**
 * Edge middleware.
 *
 * Phase 1 is a pass-through. Route protection / auth redirects are added in
 * Phase 2 once Firebase authentication is wired up.
 */
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  // Run on application routes, skipping static assets and Next internals.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|assets).*)'],
};
