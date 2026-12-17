import { defineQuery } from 'next-sanity';
import { linkPartial } from './link';

// @sanity-typegen-ignore
export const textPartial = defineQuery(`
  _id,
  _type,
  "headline": headline[language == $locale][0].value,
  "description": description[language == $locale][0].value,
  cta->{
    ${linkPartial}
  },
`);
