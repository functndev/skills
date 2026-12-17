import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse, ProxyConfig } from 'next/server';
import { routing } from '@/lib/i18n/routing';
import { STUDIO_BASE_PATH } from './sanity/constants';

const intlMiddleware = createMiddleware(routing);

export const proxy = (request: NextRequest) => {
  // Skip automatic /[locale]/[...path] redirection for Sanity Studio paths
  if (request.nextUrl.pathname.startsWith(`${STUDIO_BASE_PATH}/`)) {
    return NextResponse.next();
  }

  // Forward to the next-intl middleware so it can inject a locale into the URL
  return intlMiddleware(request);
};

export const config: ProxyConfig = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)',
};
