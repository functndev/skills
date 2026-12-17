import { defineField } from 'sanity';
import { internationalizedArray as internationalizedArrayPlugin } from 'sanity-plugin-internationalized-array';
import {
  getSlugSource,
  slugifyInLanguage,
} from '@/sanity/utils/slug-from-title';

/**
 * The content languages in the Studio. The first one is the default language:
 * previews and the page tree show its slug. Kept apart from the routing
 * locales so content and routes can differ.
 */
// Per project: the content languages, default language first.
export const supportedLanguages = [
  { id: 'de', title: 'German' },
  { id: 'en', title: 'English' },
];

/**
 * The internationalized array plugin. It adds the language filter to the given
 * document types, which are passed in because the schemas import this file.
 */
export const internationalizedArray = (languageFilterDocumentTypes: string[]) =>
  internationalizedArrayPlugin({
    languages: supportedLanguages.map(({ id, title }) => ({ id, title })),
    // New documents get an entry for every language, so none is forgotten.
    defaultLanguages: supportedLanguages.map(({ id }) => id),
    buttonAddAll: false,
    languageFilter: {
      documentTypes: languageFilterDocumentTypes,
    },
    // Every type used as `internationalizedArray<Type>` in a schema.
    fieldTypes: [
      'string',
      'text',
      'url',
      'blockSettingsLlms',
      defineField({
        name: 'slug',
        type: 'slug',
        options: {
          source: getSlugSource,
          slugify: slugifyInLanguage,
        },
      }),
    ],
  });
