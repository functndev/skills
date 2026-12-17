import { defineQuery } from 'next-sanity';
import { breadcrumbsPartial } from '../partials/breadcrumbs';
import {
  slugAlternatesDataPartial,
  slugRouteDataPartial,
} from '../partials/route-data';
import { sectionsPartial } from '../partials/sections';
import { seoMetadataPartial } from '../partials/seo';

export const allPagesRouteDataQuery = defineQuery(`*[_type == "page"]{
  _id,
  ${slugRouteDataPartial}
}`);

// A page is found by its own slug and the slugs of its parent and grandparent
// (`null` when it has none). Slugs are only unique among siblings, so the whole
// chain has to match, and a page without a parent is only found without one.
// All slugs are matched in the requested language.
export const pageBySlugQuery = defineQuery(`*[_type == "page"
  && slug[language == $locale][0].value.current == $slug
  && select(defined($parentSlug) => parent->slug[language == $locale][0].value.current == $parentSlug, !defined(parent))
  && select(defined($grandparentSlug) => parent->parent->slug[language == $locale][0].value.current == $grandparentSlug, !defined(parent->parent))
][0]{
  _id,
  ${slugRouteDataPartial}
  ${slugAlternatesDataPartial}
  ${breadcrumbsPartial}
  seo {
    ${seoMetadataPartial}
  },
  sections[]->{
    ${sectionsPartial}
  },
}`);
