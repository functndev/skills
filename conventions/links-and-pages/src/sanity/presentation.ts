import {
  defineDocuments,
  presentationTool as presentationToolPlugin,
} from 'sanity/presentation';
import { locationsResolver } from './locations';

export const presentationTool = () =>
  presentationToolPlugin({
    previewUrl: { previewMode: { enable: '/api/draft-mode/enable' } },
    resolve: {
      mainDocuments: defineDocuments([
        {
          route: '/:locale/',
          filter: `_type == "homePage"`,
        },
        {
          route: '/:locale/:slug+/',
          resolve: ({ params }) => {
            // The path is the slugs of the ancestors followed by the page's
            // own slug. Presentation params can't be `null`, so a missing
            // parent is an empty string.
            const [slug, parentSlug = '', grandparentSlug = ''] = [
              params.slug ?? '',
            ]
              .flat()
              .join('/')
              .split('/')
              .filter(Boolean)
              .reverse();

            return {
              params: {
                slug,
                parentSlug,
                grandparentSlug,
                locale: params.locale,
              },
              filter: `_type == "page"
                && slug[language == $locale][0].value.current == $slug
                && select($parentSlug != "" => parent->slug[language == $locale][0].value.current == $parentSlug, !defined(parent))
                && select($grandparentSlug != "" => parent->parent->slug[language == $locale][0].value.current == $grandparentSlug, !defined(parent->parent))`,
            };
          },
        },
      ]),
      locations: locationsResolver,
    },
  });
