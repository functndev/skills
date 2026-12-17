import type { SlugSourceFn, SlugifierFn } from 'sanity';
import speakingurl from 'speakingurl';

type LanguageEntry = { language?: string; value?: string };

/**
 * The language of the slug being generated. A localised slug is the `value` of
 * an array item, so the slug's parent is that item.
 */
const getLanguage = (parent: unknown): string | undefined =>
  (parent as LanguageEntry | undefined)?.language;

/**
 * The source of a localised slug: the document's `title` in the language of
 * the slug.
 */
export const getSlugSource: SlugSourceFn = (document, { parent }) => {
  const language = getLanguage(parent);
  const title = document.title;

  if (!language || !Array.isArray(title)) return '';

  const entry = (title as LanguageEntry[]).find(
    (item) => item.language === language,
  );

  return entry?.value ?? '';
};

/**
 * Turns a title into a slug in the language of the slug, so that German titles
 * become e.g. `ueber-uns`. The result passes `validateInternationalizedSlug`.
 */
export const slugifyInLanguage: SlugifierFn = (
  input,
  _schemaType,
  { parent },
) => speakingurl(input, { symbols: true, lang: getLanguage(parent) });
