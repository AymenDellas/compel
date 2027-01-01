import { NextRequest, NextResponse } from 'next/server';

export const config = { matcher: '/ingest/:path*' };

export function middleware(request: NextRequest) {
  const region = process.env.NEXT_PUBLIC_POSTHOG_HOST?.includes('eu.') ? 'eu' : 'us';
  const path = request.nextUrl.pathname.slice('/ingest'.length);
  const assets = path.startsWith('/static/') || path.startsWith('/array/');
  const target = new URL(`https://${region}${assets ? '-assets' : ''}.i.posthog.com`);
  target.pathname = path;
  target.search = request.nextUrl.search;

  // The outreach dashboard's sign-in cookie is scoped to the whole domain.
  // Forward only SDK request headers, never site credentials or full referrers.
  const headers = new Headers({ host: target.host });
  for (const name of ['accept', 'content-type', 'content-length', 'content-encoding', 'user-agent', 'origin', 'x-forwarded-for']) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  const token = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
  if (token && request.headers.get('authorization') === `Bearer ${token}`) {
    headers.set('authorization', `Bearer ${token}`);
  }
  return NextResponse.rewrite(target, { request: { headers } });
}
