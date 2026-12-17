import { SANITY_CACHE_TAG } from '@/lib/constants';
import { sanityFetch } from '@/sanity/live';
import { sitemapQuery } from '@/sanity/queries/sitemap';

/** The slugs, including those of the ancestors, are resolved in the locale. */
export async function getSitemapData(locale: string) {
  const { data } = await sanityFetch({
    query: sitemapQuery,
    params: { locale },
    perspective: 'published',
    stega: false,
    tags: [SANITY_CACHE_TAG, 'homePage', 'page'],
  });

  return data;
}
