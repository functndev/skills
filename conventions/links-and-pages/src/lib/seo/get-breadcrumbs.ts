import { InternalLinkHref } from '@/lib/i18n/navigation';
import { getHomePageHref, getPageHref } from '@/lib/i18n/routing';
import { SanityPartial } from '@/lib/types/sanity.types';

export type Breadcrumb = {
  label: string;
  href: InternalLinkHref;
};

/**
 * The trail from the home page to a page: the home page, the ancestors from
 * the outermost one inwards, and the page itself. The same list drives the
 * breadcrumb UI and its structured data.
 *
 * The home page is labelled with its name, or `fallbackHomeLabel` while it has
 * none. Returns an empty list when a page in the trail has no name or no URL,
 * since a trail with a gap would be wrong.
 */
export function getBreadcrumbs(
  page: SanityPartial<'breadcrumbs'> &
    Pick<SanityPartial<'pageRouteData'>, 'slug' | 'ancestors'>,
  fallbackHomeLabel: string,
): Breadcrumb[] {
  const ancestors = page.breadcrumbAncestors.flatMap((ancestor) =>
    ancestor ? [ancestor] : [],
  );

  const pages = [
    ...ancestors.map((ancestor, index) => ({
      label: ancestor.title,
      href: getPageHref({
        slug: ancestor.slug,
        ancestors: ancestors.slice(0, index),
      }),
    })),
    { label: page.title, href: getPageHref(page) },
  ];

  const breadcrumbs: Breadcrumb[] = [
    { label: page.homeTitle || fallbackHomeLabel, href: getHomePageHref() },
  ];

  for (const { label, href } of pages) {
    if (!label || !href) return [];

    breadcrumbs.push({ label, href });
  }

  return breadcrumbs;
}
