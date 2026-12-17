import { defineQuery } from 'next-sanity';
import { textPartial } from './section-text';

// One branch per section type in `PAGE_SECTION_REFERENCES`.
// @sanity-typegen-ignore
export const sectionsPartial = defineQuery(`
  _id,
  _type,
  _type == "sectionText" => {
    ${textPartial}
  },
`);
