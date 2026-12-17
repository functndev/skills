import { defineQuery } from 'next-sanity';

// @sanity-typegen-ignore
export const assetPartial = defineQuery(`
  _id,
  url,
  metadata { lqip },
  altText,
  mimeType,
`);
