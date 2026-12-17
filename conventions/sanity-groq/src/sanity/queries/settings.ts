import { defineQuery } from 'next-sanity';
import { linkPartial } from '../partials/link';

// The only settings query for rendered pages: add the fields a page needs here.
export const settingsQuery = defineQuery(`*[_type == "settings"][0]{
  _id,
  _type,
  notFoundPage {
    "headline": headline[language == $locale][0].value,
    "subline": subline[language == $locale][0].value,
    button->{
      ${linkPartial}
    },
  },
  seoDefaults {
    "description": description[language == $locale][0].value,
    image {
      asset->{
        _id,
        url
      },
      crop,
      hotspot
    }
  },
  website {
    siteName,
    alternateName
  },
  organization {
    name,
    legalName,
    "description": description[language == $locale][0].value,
    logo {
      asset->{
        _id,
        url,
        mimeType
      },
      crop
    },
    sameAs,
    address {
      streetAddress,
      postalCode,
      addressLocality,
      addressRegion,
      addressCountry
    },
    contactPoints[] {
      _key,
      contactType,
      email,
      telephone,
      availableLanguage
    },
    vatID,
    foundingDate
  },
}`);
