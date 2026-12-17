import { defineQuery } from 'next-sanity';
import { assetPartial } from './asset';

// @sanity-typegen-ignore
export const mediaImagePartial = defineQuery(`
  _id,
  _type,
  image {
    asset->{
      ${assetPartial}
    },
    crop,
    hotspot
  },
  "caption": caption[language == $locale][0].value,
  "altText": altText[language == $locale][0].value,
`);
