import { defineQuery } from 'next-sanity';

export const manifestSettingsQuery = defineQuery(`
  *[_id == "settings"][0]{
    "siteName": website.siteName
  }
`);
