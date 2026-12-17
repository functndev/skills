import { defineQuery } from 'next-sanity';

// The names of the home page and the page, and the ancestors' names and slugs
// from the outermost one inwards. A breadcrumb needs a label for each ancestor
// and the slugs to build their URLs.
// @sanity-typegen-ignore
export const breadcrumbsPartial = defineQuery(`
  "homeTitle": *[_type == "homePage"][0].title[language == $locale][0].value,
  "title": title[language == $locale][0].value,
  "breadcrumbAncestors": [
    parent->parent->{
      "title": title[language == $locale][0].value,
      "slug": slug[language == $locale][0].value.current
    },
    parent->{
      "title": title[language == $locale][0].value,
      "slug": slug[language == $locale][0].value.current
    }
  ][defined(@)],
`);
