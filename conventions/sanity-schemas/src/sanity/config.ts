import { visionTool } from '@sanity/vision';
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { env } from '@/env';
import { mediaTool } from '@/sanity/media';
import { assistTool, restrictAssistActions } from './assist';
import { STUDIO_BASE_PATH } from './constants';
import { internationalizedArray } from './i18n';
import { presentationTool } from './presentation';
import { sanitySchemas, singletons } from './schemas';
import { structure } from './structure';

const allowedSingletonActions = new Set([
  'publish',
  'discardChanges',
  'restore',
]);

const isSingletonType = (typeName: string) =>
  singletons
    .map(({ name }) => name)
    .includes(typeName as (typeof singletons)[number]['name']);

export const sanityConfig = defineConfig({
  name: 'studio',
  title: 'Sanity Studio',
  basePath: STUDIO_BASE_PATH,
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  plugins: [
    structureTool({ structure }),
    visionTool(),
    internationalizedArray(
      sanitySchemas
        .filter(({ type }) => type === 'document')
        .map(({ name }) => name),
    ),
    presentationTool(),
    mediaTool(),
    assistTool(),
    restrictAssistActions(),
  ],
  schema: {
    types: sanitySchemas,
    // Singletons can't be created from the "+" menu, only opened from the
    // structure.
    templates: (templates) =>
      templates.filter(({ schemaType }) => !isSingletonType(schemaType)),
  },
  form: {
    arrays: { collapseItems: { limit: 12 } },
  },
  document: {
    // Singletons can't be duplicated or deleted.
    actions: (input, context) =>
      isSingletonType(context.schemaType)
        ? input.filter(
            ({ action }) => action && allowedSingletonActions.has(action),
          )
        : input,
  },
});
