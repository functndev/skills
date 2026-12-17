import { defineQuery } from 'next-sanity';

// @sanity-typegen-ignore
export const singletonRouteDataPartial = defineQuery(`
  _type,
`);

// The URL of a page is its ancestors' slugs followed by its own slug. Pages
// can be nested three levels deep, so there are at most two ancestors, listed
// from the outermost one inwards.
// @sanity-typegen-ignore
export const slugRouteDataPartial = defineQuery(`
  _type,
  "slug": slug[language == $locale][0].value.current,
  "ancestors": [
    parent->parent->{
      "slug": slug[language == $locale][0].value.current
    },
    parent->{
      "slug": slug[language == $locale][0].value.current
    }
  ][defined(@)],
`);

// The slugs of every language, for building the URL of each language version.
// @sanity-typegen-ignore
export const slugAlternatesDataPartial = defineQuery(`
  "alternates": {
    "slugs": slug[]{ "locale": language, "slug": value.current },
    "ancestors": [
      parent->parent->{
        "slugs": slug[]{ "locale": language, "slug": value.current }
      },
      parent->{
        "slugs": slug[]{ "locale": language, "slug": value.current }
      }
    ][defined(@)]
  },
`);
