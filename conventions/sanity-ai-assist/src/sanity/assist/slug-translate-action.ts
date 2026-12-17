import {
  type AssistFieldActionProps,
  defineAssistFieldAction,
} from '@sanity/assist';
import { TranslateIcon } from '@sanity/icons/Translate';
import { useMemo } from 'react';
import { useClient } from 'sanity';
import speakingurl from 'speakingurl';
import { supportedLanguages } from '@/sanity/i18n';
import { SITE_CONTEXT } from './site-context';
import {
  createKey,
  getLanguageEntries,
  isRecord,
  useLiveDocumentValue,
} from './utils';

const SLUG_FIELD = 'slug';
export const SLUG_ARRAY_TYPE = 'internationalizedArraySlug';

/**
 * The "Translate slug" action of localised slug fields. It translates the
 * slug of the first language into every other language with a plain LLM
 * prompt and writes the result through the same slug normalisation as
 * `slugifyInLanguage`, so the result is always a valid slug.
 */
export function useSlugTranslateAction(props: AssistFieldActionProps) {
  const { actionType, documentIdForAction, path, schemaType } = props;
  const getDocumentValue = useLiveDocumentValue(props);
  const client = useClient({ apiVersion: 'vX' });
  const isSlugField =
    actionType === 'field' &&
    path.length === 1 &&
    path[0] === SLUG_FIELD &&
    schemaType.name === SLUG_ARRAY_TYPE;

  return useMemo(() => {
    if (!isSlugField) return undefined;

    return defineAssistFieldAction({
      title: 'Translate slug',
      icon: TranslateIcon,
      onAction: async () => {
        const [source, ...targets] = supportedLanguages;
        const document = getDocumentValue();
        const entries = getLanguageEntries(document[SLUG_FIELD]);
        const sourceValue = entries.find(
          ({ language }) => language === source.id,
        )?.value;
        const sourceSlug =
          isRecord(sourceValue) && typeof sourceValue.current === 'string'
            ? sourceValue.current
            : undefined;

        if (!sourceSlug) {
          throw new Error(`Add a ${source.title} slug first to translate it.`);
        }

        const translations = await Promise.all(
          targets.map(async ({ id, title }) => {
            const translation = await client.agent.action.prompt({
              instruction: `
${SITE_CONTEXT}
Translate the URL slug "$slug" from ${source.title} into ${title}.
It is the last part of the URL of a website page. Translate its meaning, as a native speaker would name that page.
Answer with the translated words only: no quotes, no explanation.`,
              instructionParams: { slug: sourceSlug },
              temperature: 0,
            });
            const current = speakingurl(translation.trim(), {
              symbols: true,
              lang: id,
            });

            if (!current) {
              throw new Error(`Could not translate the slug into ${title}.`);
            }

            return { id, current };
          }),
        );

        const transaction = client
          .transaction()
          .createIfNotExists({ ...document, _id: documentIdForAction });

        for (const { id, current } of translations) {
          const existing = entries.find(({ language }) => language === id);

          if (existing) {
            const valuePath = `${SLUG_FIELD}[_key=="${existing.key}"].value`;

            transaction.patch(documentIdForAction, (patch) =>
              patch.set({ [valuePath]: { _type: 'slug', current } }),
            );
          } else {
            transaction.patch(documentIdForAction, (patch) =>
              patch
                .setIfMissing({ [SLUG_FIELD]: [] })
                .insert('after', `${SLUG_FIELD}[-1]`, [
                  {
                    _key: createKey(),
                    _type: `${SLUG_ARRAY_TYPE}Value`,
                    language: id,
                    value: { _type: 'slug', current },
                  },
                ]),
            );
          }
        }

        await transaction.commit();
      },
    });
  }, [client, documentIdForAction, getDocumentValue, isSlugField]);
}
