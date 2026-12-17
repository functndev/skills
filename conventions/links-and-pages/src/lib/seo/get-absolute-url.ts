import type { Locale } from 'next-intl';
import { SITE_ORIGIN } from '@/lib/constants';
import { InternalLinkHref, getPathname } from '@/lib/i18n/navigation';

/**
 * The absolute URL of an internal href in a locale. It ends in a slash, like
 * the canonical URLs of the pages, which `getPathname` leaves out.
 */
export function getAbsoluteUrl(href: InternalLinkHref, locale: Locale): string {
  const pathname = getPathname({ href, locale });

  return new URL(
    pathname.endsWith('/') ? pathname : `${pathname}/`,
    SITE_ORIGIN,
  ).toString();
}
