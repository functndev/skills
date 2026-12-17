import { SANITY_CACHE_TAG } from '@/lib/constants';
import { sanityFetch } from '@/sanity/live';
import { homePageQuery } from '@/sanity/queries/home-page';

export async function getHomePage(locale: string) {
  const { data } = await sanityFetch({
    query: homePageQuery,
    params: { locale },
    tags: [SANITY_CACHE_TAG, 'homePage'],
  });

  return data;
}
