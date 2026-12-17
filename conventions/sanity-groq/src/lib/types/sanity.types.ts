import { InferValue } from '@portabletext/react';
import type { SanityQueries } from '@sanity/client';
import { StegaBranded, StegaCleaned, defineQuery } from 'next-sanity';
import { breadcrumbsPartial } from '@/sanity/partials/breadcrumbs';
import { linkPartial } from '@/sanity/partials/link';
import { mediaImagePartial } from '@/sanity/partials/media-image';
import {
  singletonRouteDataPartial,
  slugAlternatesDataPartial,
  slugRouteDataPartial,
} from '@/sanity/partials/route-data';
import { textPartial } from '@/sanity/partials/section-text';
import { seoMetadataPartial } from '@/sanity/partials/seo';
import { PartialTypesResult } from '@/sanity/typegen/query-types';

/**
 * This query is only used to generate types for all our partials. By adding a
 * partial to this query, you can then use the `SanityPartial<T>` type below to
 * get the type:
 *
 * @example
 * type PageRouteData = SanityPartial<'pageRouteData'>;
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const partialTypes = defineQuery(`{
  "homePageRouteData": *[_type == "homePage"][0] {
    ${singletonRouteDataPartial}
  },
  "pageRouteData": *[_type == "page"][0] {
    ${slugRouteDataPartial}
  },
  "pageAlternatesData": *[_type == "page"][0] {
    ${slugAlternatesDataPartial}
  },
  "breadcrumbs": *[_type == "page"][0] {
    ${breadcrumbsPartial}
  },
  "link": *[_type == "link"][0] {
    ${linkPartial}
  },
  "mediaImage": *[_type == "mediaImage"][0] {
    ${mediaImagePartial}
  },
  "seoMetadata": *[_type == "page"][0].seo {
    ${seoMetadataPartial}
  },
  "text": *[_type == "sectionText"][0] {
    ${textPartial}
  },
}`);

export type SanityPartial<T extends keyof PartialTypesResult> = NonNullable<
  StegaCleaned<PartialTypesResult[T]> | StegaBranded<PartialTypesResult[T]>
>;

export type PortableTextValue = InferValue<SanityQueries[keyof SanityQueries]>;
