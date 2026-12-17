import { defineQuery } from 'next-sanity';
import { slugRouteDataPartial } from '../partials/route-data';

// Also lists the pages in llms.txt, with their titles and descriptions.
export const sitemapQuery = defineQuery(`{
  "homePage": *[_type == "homePage"][0]{
    _updatedAt,
    "title": coalesce(seo.title[language == $locale][0].value, title[language == $locale][0].value),
    "description": seo.description[language == $locale][0].value,
    seo { index }
  },
  "pages": *[_type == "page"]{
    _updatedAt,
    ${slugRouteDataPartial}
    "title": coalesce(seo.title[language == $locale][0].value, title[language == $locale][0].value),
    "description": seo.description[language == $locale][0].value,
    seo { index }
  }
}`);
