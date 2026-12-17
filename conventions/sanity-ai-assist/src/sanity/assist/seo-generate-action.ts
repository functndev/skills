import {
  type AssistFieldActionProps,
  defineAssistFieldAction,
} from '@sanity/assist';
import { SearchIcon } from '@sanity/icons/Search';
import { useMemo } from 'react';
import { useClient } from 'sanity';
import { supportedLanguages } from '@/sanity/i18n';
import { SITE_CONTEXT } from './site-context';
import {
  type LanguageEntry,
  createKey,
  getLanguageEntries,
  isFilledString,
  isRecord,
  useLiveDocumentValue,
} from './utils';

const SEO_FIELD = 'seo';
const SEO_DOCUMENT_TYPES = ['page', 'homePage'];
// The reference fields whose documents hold the page's content, in reading
// order, e.g. a hero before the sections.
const SEO_CONTENT_FIELDS = ['sections'];
const SEO_FIELD_TYPES = {
  title: 'internationalizedArrayStringValue',
  description: 'internationalizedArrayTextValue',
} as const;
const SEO_DESCRIPTION_MAX_LENGTH = 160;
const SEO_DESCRIPTION_TARGET_LENGTH = '140–155';
const SEO_TITLE_MAX_LENGTH = 60;
const SEO_CONTENT_MAX_LENGTH = 8000;

const SEO_INSTRUCTION = `
You are a senior SEO copywriter. ${SITE_CONTEXT}
Write the title tag and meta description that appear in search results for the page below.
Write in $language. Keep brand and product names untranslated.

Page name: $pageName

Page content:
$content

First work out the page's primary keyword, the phrase the site's audience would search for to find this page, and the search intent behind it.

Answer with JSON containing "title" and "description".
- "title": at most $maxTitleLength characters. Put the primary keyword naturally near the start, without keyword stuffing. Make it specific and eye-catching: lead with the concrete benefit or the most distinctive point of the page. Don't add the site name.
- "description": aim for ${SEO_DESCRIPTION_TARGET_LENGTH} characters and never exceed ${SEO_DESCRIPTION_MAX_LENGTH}. Write it in active voice with a clear value proposition, and end on a natural next step where the page supports one, such as getting in touch or learning more.

Tone: confident, engaging and human. Prefer concrete benefits over vague claims, and plain words over jargon. Don't use clickbait, empty superlatives, exclamation marks or quotation marks.
Accuracy comes first: only use facts from the page content, and describe what the page really offers.
`;

/** Returns every text in a localised value: strings and Portable Text. */
function collectLocalisedStrings(value: unknown): string[] {
  if (typeof value === 'string') return value.trim() ? [value.trim()] : [];
  if (Array.isArray(value)) return value.flatMap(collectLocalisedStrings);
  if (!isRecord(value)) return [];

  if (value._type === 'block' && Array.isArray(value.children)) {
    const text = value.children
      .map((child: unknown) =>
        isRecord(child) && typeof child.text === 'string' ? child.text : '',
      )
      .join('')
      .trim();
    return text ? [text] : [];
  }

  return Object.entries(value).flatMap(([key, child]) =>
    key.startsWith('_') ? [] : collectLocalisedStrings(child),
  );
}

/**
 * Returns the text a visitor reads in one language: the localised fields of a
 * document, at any depth. Fields that are not localised hold settings rather
 * than copy, so they are skipped.
 */
function collectPageText(node: unknown, language: string): string[] {
  if (Array.isArray(node)) {
    const isLocalised =
      node.length > 0 &&
      node.every(
        (item: unknown) =>
          isRecord(item) &&
          typeof item._type === 'string' &&
          item._type.startsWith('internationalizedArray'),
      );

    if (isLocalised) {
      return collectLocalisedStrings(
        getLanguageEntries(node).find((entry) => entry.language === language)
          ?.value,
      );
    }

    return node.flatMap((item: unknown) => collectPageText(item, language));
  }

  if (!isRecord(node)) return [];

  return Object.entries(node).flatMap(([key, child]) =>
    key.startsWith('_') ? [] : collectPageText(child, language),
  );
}

function getReferenceIds(value: unknown): string[] {
  const references = Array.isArray(value) ? value : [value];

  return references.flatMap((reference: unknown) =>
    isRecord(reference) && typeof reference._ref === 'string'
      ? [reference._ref]
      : [],
  );
}

function findEntry(entries: LanguageEntry[], language: string) {
  return entries.find((entry) => entry.language === language);
}

/**
 * The "Generate SEO title and description" action of pages and the home page,
 * in the document menu and on the SEO field. For every language whose search
 * title or description is empty it writes the missing ones from the page name
 * and its content in that language. It leaves filled-in texts alone, so
 * editors' own wording is never replaced.
 */
export function useSeoGenerateAction(props: AssistFieldActionProps) {
  const { actionType, documentIdForAction, documentSchemaType, path } = props;
  const getDocumentValue = useLiveDocumentValue(props);
  const client = useClient({ apiVersion: 'vX' });
  const isSeoAction =
    SEO_DOCUMENT_TYPES.includes(documentSchemaType.name) &&
    (actionType === 'document' || (path.length === 1 && path[0] === SEO_FIELD));

  return useMemo(() => {
    if (!isSeoAction) return undefined;

    return defineAssistFieldAction({
      title: 'Generate SEO title and description',
      icon: SearchIcon,
      onAction: async () => {
        const document = getDocumentValue();
        const seo = document[SEO_FIELD];
        const seoFields = isRecord(seo) ? seo : {};
        const entriesByField = {
          title: getLanguageEntries(seoFields.title),
          description: getLanguageEntries(seoFields.description),
        };

        const emptyLanguages = supportedLanguages.filter(
          ({ id }) =>
            !isFilledString(findEntry(entriesByField.title, id)?.value) ||
            !isFilledString(findEntry(entriesByField.description, id)?.value),
        );

        if (!emptyLanguages.length) {
          throw new Error(
            'The search title and description are already filled in for every language.',
          );
        }

        // The drafts perspective returns the unpublished edits of the
        // referenced documents, which the page references by their published
        // ids.
        const draftsClient = client.withConfig({ perspective: 'drafts' });
        const ids = SEO_CONTENT_FIELDS.flatMap((field) =>
          getReferenceIds(document[field]),
        );
        const [referencedDocuments, siteName] = await Promise.all([
          ids.length
            ? draftsClient.fetch<{ _id: string }[]>(`*[_id in $ids]`, { ids })
            : [],
          draftsClient.fetch<string | null>(
            `*[_id == "settings"][0].website.siteName`,
          ),
        ]);
        const orderedDocuments = ids.flatMap((id) =>
          referencedDocuments.filter((referenced) => referenced._id === id),
        );

        const maxTitleLength =
          seoFields.titlePostfix !== false && siteName
            ? SEO_TITLE_MAX_LENGTH - ` | ${siteName}`.length
            : SEO_TITLE_MAX_LENGTH;

        const generated = await Promise.all(
          emptyLanguages.map(async ({ id, title }) => {
            const pageName = collectPageText(document.title, id).join(' ');
            const content = collectPageText(orderedDocuments, id)
              .join('\n')
              .slice(0, SEO_CONTENT_MAX_LENGTH);

            if (!pageName && !content) return { id, title, texts: undefined };

            const response: unknown = await client.agent.action.prompt({
              instruction: SEO_INSTRUCTION,
              instructionParams: {
                language: title,
                pageName,
                content: content || pageName,
                maxTitleLength: String(maxTitleLength),
              },
              format: 'json',
              temperature: 0.5,
            });

            return {
              id,
              title,
              texts: isRecord(response) ? response : undefined,
            };
          }),
        );

        const missingContent = generated
          .filter(({ texts }) => !texts)
          .map(({ title }) => title);

        if (missingContent.length === generated.length) {
          throw new Error(
            `Add a page name or content in ${missingContent.join(' and ')} first to generate its search texts.`,
          );
        }

        const transaction = client
          .transaction()
          .createIfNotExists({ ...document, _id: documentIdForAction })
          .patch(documentIdForAction, (patch) =>
            patch.setIfMissing({ [SEO_FIELD]: { _type: 'seoMetadata' } }),
          );

        for (const field of ['title', 'description'] as const) {
          const newEntries: Record<string, unknown>[] = [];

          for (const { id, texts } of generated) {
            const generatedText = texts?.[field];
            const text =
              typeof generatedText === 'string' ? generatedText.trim() : '';
            const existing = findEntry(entriesByField[field], id);

            if (!text || isFilledString(existing?.value)) continue;

            if (existing) {
              const valuePath = `${SEO_FIELD}.${field}[_key=="${existing.key}"].value`;

              transaction.patch(documentIdForAction, (patch) =>
                patch.set({ [valuePath]: text }),
              );
            } else {
              newEntries.push({
                _key: createKey(),
                _type: SEO_FIELD_TYPES[field],
                language: id,
                value: text,
              });
            }
          }

          if (newEntries.length) {
            transaction.patch(documentIdForAction, (patch) =>
              patch
                .setIfMissing({ [`${SEO_FIELD}.${field}`]: [] })
                .insert('after', `${SEO_FIELD}.${field}[-1]`, newEntries),
            );
          }
        }

        await transaction.commit();

        if (missingContent.length) {
          throw new Error(
            `Generated the search texts, except for ${missingContent.join(' and ')}, which has no page name or content yet.`,
          );
        }
      },
    });
  }, [client, documentIdForAction, getDocumentValue, isSeoAction]);
}
