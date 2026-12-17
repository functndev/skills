import type { Locale } from 'next-intl';
import { stegaClean } from 'next-sanity';
import type { BreadcrumbList, WithContext } from 'schema-dts';
import { getAbsoluteUrl } from '@/lib/seo/get-absolute-url';
import type { Breadcrumb } from '@/lib/seo/get-breadcrumbs';

/**
 * Maps a breadcrumb trail to schema.org `BreadcrumbList` markup. Returns
 * `null` for a trail without at least one page below the home page.
 */
export function getBreadcrumbStructuredData(
  breadcrumbs: Breadcrumb[],
  locale: Locale,
): WithContext<BreadcrumbList> | null {
  if (breadcrumbs.length < 2) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map(({ label, href }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: stegaClean(label),
      item: getAbsoluteUrl(href, locale),
    })),
  };
}
