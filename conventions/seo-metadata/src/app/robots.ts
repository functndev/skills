import { type MetadataRoute } from 'next';
import { SITE_ORIGIN } from '@/lib/constants';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      disallow: ['/studio/'],
    },
    sitemap: new URL('sitemap_index.xml', SITE_ORIGIN).toString(),
  };
}
