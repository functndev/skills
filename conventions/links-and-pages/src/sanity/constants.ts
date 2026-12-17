import { TypeReference } from 'sanity';
import {
  singletonRouteDataPartial,
  slugRouteDataPartial,
} from './partials/route-data';

export const STUDIO_BASE_PATH = '/studio';

/**
 * The deepest a page can be nested: grandparent, parent and the page. The
 * queries, partials and Presentation resolver spell out each level, so
 * changing it means changing them too (see `links-and-pages.md`).
 */
export const MAX_PAGE_DEPTH = 3;

/**
 * When adding a new routable document type, add it to this list. This will tell
 * Sanity Studio to show your documents in dropdowns for links + menus.
 */
export const ROUTABLE_DOCUMENT_TYPES = ['homePage', 'page'] as const;

export const ROUTABLE_DOCUMENT_REFERENCES: TypeReference[] =
  ROUTABLE_DOCUMENT_TYPES.map((type) => ({ type }));

/**
 * What a button or menu item can point to: a link document, or a routable
 * document directly. Every type has a `title`, which is the label.
 */
export const LINK_REFERENCES: TypeReference[] = [
  { type: 'link' },
  ...ROUTABLE_DOCUMENT_REFERENCES,
];

/**
 * The route data partial of each routable document type. The Studio's
 * Presentation tool builds its document URLs from these at runtime.
 */
export const ROUTE_DATA_PARTIALS: Record<
  (typeof ROUTABLE_DOCUMENT_TYPES)[number],
  string
> = {
  homePage: singletonRouteDataPartial,
  page: slugRouteDataPartial,
};

/** The section types editors can add to a page. */
export const PAGE_SECTION_REFERENCES: TypeReference[] = [
  { type: 'sectionText' },
];
