import {
  type AssistFieldActionProps,
  assist,
  defaultLanguageOutputs,
  defineAssistFieldActionGroup,
} from '@sanity/assist';
import { useMemo } from 'react';
import {
  type DocumentFieldActionGroup,
  type DocumentFieldActionItem,
  type SchemaType,
  definePlugin,
} from 'sanity';
import { isKeySegment } from '@sanity/types';
import { useAltTextAction } from './assist/alt-text-action';
import { useSeoGenerateAction } from './assist/seo-generate-action';
import { TRANSLATION_STYLEGUIDE } from './assist/site-context';
import {
  SLUG_ARRAY_TYPE,
  useSlugTranslateAction,
} from './assist/slug-translate-action';
import { supportedLanguages } from './i18n';
import { sanitySchemas } from './schemas';

function isExcluded(type: SchemaType) {
  return type.options?.aiAssist?.exclude === true;
}

/**
 * Slugs are copied unchanged by the translate API instead of being
 * translated, so they have their own translate action.
 */
function isSlug(type: SchemaType) {
  return type.name.startsWith(SLUG_ARRAY_TYPE);
}

function useCustomFieldActions(props: AssistFieldActionProps) {
  const altTextAction = useAltTextAction(props);
  const slugAction = useSlugTranslateAction(props);
  const seoAction = useSeoGenerateAction(props);

  return useMemo(
    () => [
      altTextAction &&
        defineAssistFieldActionGroup({
          title: 'Alt text',
          children: [altTextAction],
        }),
      slugAction &&
        defineAssistFieldActionGroup({
          title: 'Translation',
          children: [slugAction],
        }),
      seoAction &&
        defineAssistFieldActionGroup({
          title: 'SEO',
          children: [seoAction],
        }),
    ],
    [altTextAction, slugAction, seoAction],
  );
}

/**
 * AI Assist, used for translating localised fields and for the custom actions
 * in `./assist/`: alt text, slug translation and SEO texts.
 *
 * Fields opt in to a translate button with `options.aiAssist.translateAction`;
 * every field that is not localised sets `options.aiAssist.exclude`.
 */
export const assistTool = () =>
  assist({
    translate: {
      styleguide: TRANSLATION_STYLEGUIDE,
      field: {
        // Every document type gets the "Translate fields" action, which
        // translates all of its localised fields at once.
        documentTypes: sanitySchemas
          .filter(({ type }) => type === 'document')
          .map(({ name }) => name),
        languages: supportedLanguages,
        // Excluded fields are left out of the schema AI Assist sends to the
        // translate API, which rejects paths into them, so they are skipped
        // here as well.
        translationOutputs: (member, enclosingType, ...languages) =>
          isExcluded(member.schemaType) ||
          isExcluded(enclosingType) ||
          isSlug(member.schemaType) ||
          isSlug(enclosingType)
            ? undefined
            : defaultLanguageOutputs(member, enclosingType, ...languages),
      },
    },
    fieldActions: {
      useFieldActions: useCustomFieldActions,
    },
  });

const ASSIST_FIELD_ACTIONS_NAME = 'sanity-assist-actions';
const MANAGE_INSTRUCTIONS_TITLE = 'Manage instructions';

function trimActions(
  node: DocumentFieldActionItem | DocumentFieldActionGroup,
  hide: boolean,
): DocumentFieldActionItem | DocumentFieldActionGroup {
  if (hide) return { ...node, hidden: true };

  // A single action is the button AI Assist shows on fields that have nothing
  // else to offer, and it only opens the instructions panel.
  if (node.type !== 'group') return { ...node, hidden: true };

  const children = node.children.filter(
    (child) =>
      child.type !== 'action' || child.title !== MANAGE_INSTRUCTIONS_TITLE,
  );

  return { ...node, children, hidden: node.hidden || !children.length };
}

/**
 * Trims the AI Assist menu to the translation and generation actions, which
 * has to come after `assistTool()`:
 *
 * - The free-form "Manage instructions" entry is removed everywhere.
 * - Fields inside array items get no AI Assist button. That includes the
 *   entry of each language in a localised field, so a localised field has one
 *   AI Assist button that translates it as a whole.
 */
export const restrictAssistActions = definePlugin({
  name: 'restrict-assist-actions',
  document: {
    unstable_fieldActions: (actions) =>
      actions.map((action) =>
        action.name === ASSIST_FIELD_ACTIONS_NAME
          ? {
              ...action,
              useAction: (props) =>
                trimActions(
                  action.useAction(props),
                  props.path.some(isKeySegment),
                ),
            }
          : action,
      ),
  },
});
