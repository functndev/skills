import {
  type AssistFieldActionProps,
  defineAssistFieldAction,
} from '@sanity/assist';
import { ImageIcon } from '@sanity/icons/Image';
import { useMemo } from 'react';
import { useClient } from 'sanity';
import { supportedLanguages } from '@/sanity/i18n';
import { SITE_CONTEXT } from './site-context';
import {
  createKey,
  getLanguageEntries,
  getLanguageTitle,
  isRecord,
  useLiveDocumentValue,
} from './utils';

const ALT_TEXT_DOCUMENT_TYPE = 'mediaImage';
const ALT_TEXT_FIELD = 'altText';
const ALT_TEXT_SOURCE_FIELD = 'image';

const ALT_TEXT_INSTRUCTION = `
${SITE_CONTEXT}
Write alt text for the image, for screen reader users.
Describe what the image shows and its purpose on a website in one or two short sentences, ideally under 125 characters.
Don't start with "Image of" or "Picture of". If the image contains text, include it.
`;

/**
 * The "Generate from image" action of the alt text field of image documents.
 * It describes the document's image with Agent Action Transform, once per
 * supported language, adding the languages the field does not have yet.
 */
export function useAltTextAction(props: AssistFieldActionProps) {
  const {
    actionType,
    documentSchemaType,
    documentIdForAction,
    getConditionalPaths,
    path,
    schemaId,
    schemaType,
  } = props;
  const getDocumentValue = useLiveDocumentValue(props);
  const client = useClient({ apiVersion: 'vX' });
  const isAltTextField =
    actionType === 'field' &&
    documentSchemaType.name === ALT_TEXT_DOCUMENT_TYPE &&
    path.length === 1 &&
    path[0] === ALT_TEXT_FIELD;

  return useMemo(() => {
    if (!isAltTextField) return undefined;

    return defineAssistFieldAction({
      title: 'Generate from image',
      icon: ImageIcon,
      onAction: async () => {
        const document = getDocumentValue();
        const sourceImage = document[ALT_TEXT_SOURCE_FIELD];

        if (!isRecord(sourceImage) || !sourceImage.asset) {
          throw new Error('Add an image first to generate its alt text.');
        }

        const entries = getLanguageEntries(document[ALT_TEXT_FIELD]);
        const newEntries = supportedLanguages
          .filter(({ id }) => !entries.some(({ language }) => language === id))
          .map(({ id }) => ({
            _key: createKey(),
            _type: `${schemaType.name}Value`,
            language: id,
          }));

        // Agent Actions can only write to entries that exist, so languages
        // the editor has not added yet get an empty entry first.
        if (newEntries.length) {
          await client
            .transaction()
            .createIfNotExists({ ...document, _id: documentIdForAction })
            .patch(documentIdForAction, (patch) =>
              patch
                .setIfMissing({ [ALT_TEXT_FIELD]: [] })
                .insert('after', `${ALT_TEXT_FIELD}[-1]`, newEntries),
            )
            .commit();
        }

        const keysByLanguage = new Map(
          [
            ...entries.map(({ key, language }) => ({ _key: key, language })),
            ...newEntries,
          ].map(({ _key, language }) => [language, _key]),
        );

        await client.agent.action.transform({
          schemaId,
          documentId: documentIdForAction,
          instruction: ALT_TEXT_INSTRUCTION,
          target: supportedLanguages.map(({ id }) => ({
            path: [
              ALT_TEXT_FIELD,
              { _key: keysByLanguage.get(id) ?? '' },
              'value',
            ],
            operation: {
              type: 'image-description',
              sourcePath: [ALT_TEXT_SOURCE_FIELD],
            },
            instruction: `${ALT_TEXT_INSTRUCTION}\nWrite it in ${getLanguageTitle(id)}.`,
          })),
          conditionalPaths: { paths: getConditionalPaths() },
        });
      },
    });
  }, [
    client,
    documentIdForAction,
    getConditionalPaths,
    getDocumentValue,
    isAltTextField,
    schemaId,
    schemaType.name,
  ]);
}
