import type { AssistFieldActionProps } from '@sanity/assist';
import { useCallback } from 'react';
import { type SanityDocumentLike, getPublishedId } from 'sanity';
// Sanity 7 moved this hook to its lazy private entry (see the tombstone on the
// old export). Field actions only run in the Studio, which loads lazily.
import { useEditState } from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy';
import { supportedLanguages } from '@/sanity/i18n';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isFilledString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Returns the key, language and value of every entry in an internationalized
 * array value.
 */
export function getLanguageEntries(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry: unknown) => {
    if (!isRecord(entry) || typeof entry._key !== 'string') return [];

    const language =
      typeof entry.language === 'string' ? entry.language : entry._key;

    return [{ key: entry._key, language, value: entry.value }];
  });
}

export type LanguageEntry = ReturnType<typeof getLanguageEntries>[number];

/** Creates a key for a new array item. */
export function createKey() {
  return crypto.randomUUID().replaceAll('-', '').slice(0, 12);
}

export function getLanguageTitle(languageId: string) {
  return (
    supportedLanguages.find(({ id }) => id === languageId)?.title ?? languageId
  );
}

/**
 * Returns a function that reads the document as it is in the Studio right
 * now, including edits that are not saved yet. The `getDocumentValue` that
 * AI Assist passes to field actions keeps returning the document as it was
 * when the action first rendered.
 */
export function useLiveDocumentValue({
  documentIdForAction,
  documentSchemaType,
  getDocumentValue,
}: AssistFieldActionProps) {
  const { draft, published } = useEditState(
    getPublishedId(documentIdForAction),
    documentSchemaType.name,
  );
  return useCallback(
    (): SanityDocumentLike => draft ?? published ?? getDocumentValue(),
    [draft, published, getDocumentValue],
  );
}
