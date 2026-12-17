import { defineQuery } from 'next-sanity';

// @sanity-typegen-ignore
export const seoMetadataPartial = defineQuery(`
    "title": title[language == $locale][0].value,
    "description": description[language == $locale][0].value,
    follow,
    index,
    image {
        asset -> {
            _id,
            url
        },
        crop,
        hotspot
    },
    titlePostfix,
    "sharingTitle": sharingTitle[language == $locale][0].value,
    "sharingDescription": sharingDescription[language == $locale][0].value,
`);
