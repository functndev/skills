import { pipe, sortBy, uniqueBy } from 'remeda';
import { filter, from, map, mergeMap, scan } from 'rxjs';
import { getDraftId } from 'sanity';
import type {
  DocumentLocation,
  DocumentLocationResolver,
} from 'sanity/presentation';
import { getPathname } from '@/lib/i18n/navigation';
import {
  getRoutableDocumentHref,
  isRoutableDocumentType,
  routing,
} from '@/lib/i18n/routing';
import { ROUTE_DATA_PARTIALS } from './constants';

/**
 * When you view a routable document in Sanity Studio we present a list of URLs
 * at the top where you can live preview the document in edit mode.
 *
 * This function is used to generate the list of URLs for a given document.
 *
 * @param params - The parameters passed to the resolver.
 * @param context - The context passed to the resolver.
 * @returns A stream of document locations.
 */
export const locationsResolver: DocumentLocationResolver = (
  { type, id },
  context,
) => {
  // For non-routable documents we don't need to generate locations
  if (!isRoutableDocumentType(type)) {
    return null;
  }

  const routeDataPartial = ROUTE_DATA_PARTIALS[type];

  const query = {
    fetch: `*[_id==$id][0]{${routeDataPartial}}`,
    listen: `*[_id in [$id,$draftId]]`,
  };

  // For each locale query the current doc and fetch its route data
  const locales$ = from(routing.locales).pipe(
    mergeMap((locale) => {
      const queryParams = {
        id,
        draftId: getDraftId(id),
        locale,
      };

      return context.documentStore
        .listenQuery(query, queryParams, {
          perspective: 'drafts',
        })
        .pipe(map((doc) => ({ doc, locale })));
    }),
  );

  // Return a streaming list of locations
  return locales$.pipe(
    map(({ doc, locale }): DocumentLocation | null => {
      if (!doc || !('_type' in doc)) return null;

      const href = getRoutableDocumentHref(doc);

      if (!href) return null;

      return {
        title: locale.toUpperCase(),
        href: getPathname({ href, locale }),
      };
    }),
    filter((location) => location !== null),
    scan((acc, curr) => {
      // When updates happen during editing...
      return pipe(
        [curr, ...acc], // accept the update as higher priority to existing versions
        uniqueBy((location) => location.title), // deduplicate by title to remove old versions
        sortBy((location) => location.title), // maintain a consistent sort order
      );
    }, new Array<DocumentLocation>()),
    map((locations) => ({ locations })),
  );
};
