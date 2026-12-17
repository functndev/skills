import { SANITY_CACHE_TAG } from '@/lib/constants';
import { MAX_PAGE_DEPTH } from '@/sanity/constants';
import { sanityFetch } from '@/sanity/live';
import { allPagesRouteDataQuery, pageBySlugQuery } from '@/sanity/queries/page';

const tags = [SANITY_CACHE_TAG, 'page'];

/**
 * Finds the page at a path, given as the slugs of its ancestors followed by
 * its own slug. Returns `null` when no page has exactly that chain of parents.
 */
export async function getPageBySlug(locale: string, segments: string[]) {
  if (segments.length === 0 || segments.length > MAX_PAGE_DEPTH) return null;

  const [slug, parentSlug = null, grandparentSlug = null] = [
    ...segments,
  ].reverse();

  const { data } = await sanityFetch({
    query: pageBySlugQuery,
    params: {
      slug,
      parentSlug,
      grandparentSlug,
      locale,
    },
    // The breadcrumbs read the name of the home page.
    tags: [...tags, 'homePage'],
  });

  return data;
}

export async function getAllPagesRouteData(locale: string) {
  const { data } = await sanityFetch({
    query: allPagesRouteDataQuery,
    params: { locale },
    perspective: 'published',
    stega: false,
    tags,
  });

  return data;
}
