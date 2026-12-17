import { defineQuery } from 'next-sanity';
import { sectionsPartial } from '../partials/sections';
import { seoMetadataPartial } from '../partials/seo';

export const homePageQuery = defineQuery(`*[_type == "homePage"][0]{
  _id,
  seo {
    ${seoMetadataPartial}
  },
  sections[]->{
    ${sectionsPartial}
  },
}`);
