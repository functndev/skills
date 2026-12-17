import { defineQuery } from 'next-sanity';
import { singletonRouteDataPartial, slugRouteDataPartial } from './route-data';

// A link document or a routable document. Each has a `title`, the label of
// the button or menu item that links to it.
// @sanity-typegen-ignore
export const linkPartial = defineQuery(`
  _id,
  _type,
  _type == 'homePage' => {
    ${singletonRouteDataPartial}
    "title": title[language == $locale][0].value,
  },
  _type == 'page' => {
    ${slugRouteDataPartial}
    "title": title[language == $locale][0].value,
  },
  _type == 'link' => {
    openInNewWindow,
    noFollow,
    "title": title[language == $locale][0].value,
    type,
    externalUrl,
    "internalLink": internalLink->{
      _type == 'homePage' => {
        ${singletonRouteDataPartial}
      },
      _type == 'page' => {
        ${slugRouteDataPartial}
      },
    }
  },
`);
