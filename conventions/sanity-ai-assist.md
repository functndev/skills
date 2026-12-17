---
paths:
  - 'src/sanity/assist.ts'
  - 'src/sanity/assist/**'
  - 'src/sanity/schemas/**'
---

# Sanity AI Assist

Depends on: sanity-schemas, i18n

## Rules

- Use AI Assist only for translating localised fields and for our custom actions (alt text from image, slug translation, SEO title and description). Keep `restrictAssistActions()` after `assistTool()` in `sanity.config.ts`, so editors get no free-form instructions.
- Every schema field opts in or out:
  - Localised fields (`internationalizedArray*`) → `options: { aiAssist: { translateAction: true } }`.
  - Object types that contain localised fields → `translateAction: true` on the object type, and on every array field of them. Never `exclude` (it hides the children from translation).
  - Localised slugs → neither; translation skips them and the "Translate slug" action handles them.
  - Everything else (plain strings, references, images, booleans, arrays of references) → `options: { aiAssist: { exclude: true } }`.
- New document types get the "Translate fields" action automatically (every `type: 'document'` in `sanitySchemas`); only set the field options above.
- After schema changes, run `bun run sanity:schema:deploy`: AI Assist and Agent Actions work on the deployed schema.
- A new custom action goes in its own `src/sanity/assist/<name>-action.ts` as a `use…Action(props)` hook that returns `undefined` for fields it doesn't apply to, and gets its own group in `useCustomFieldActions`.
- In custom actions:
  - Read the document with `useLiveDocumentValue(props)`, never `props.getDocumentValue` (it returns the document as of the first render).
  - Start every instruction with `SITE_CONTEXT`.
  - Use `useClient({ apiVersion: 'vX' })`; Agent Actions only exist there.
  - Write in one transaction that starts with `createIfNotExists({ ...document, _id: documentIdForAction })`, and add missing language entries before an Agent Action writes into them.
  - Never overwrite text the editor has filled in, unless the action exists to replace it (like the slug translation).
  - Throw an `Error` with an editor-facing message when input is missing; AI Assist shows it.

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/sanity/assist.ts`: the plugin (`assistTool`, `restrictAssistActions`), the `translationOutputs` hook and the action registry. Adapt nothing unless adding an action.
- `src/sanity/assist/site-context.ts`: site context and translation style guide. Write both per project.
- `src/sanity/assist/utils.ts`: `useLiveDocumentValue` and helpers for localised values.
- `src/sanity/assist/alt-text-action.ts`: "Generate from image" on `mediaImage.altText`. Adapt the field names if the image document differs.
- `src/sanity/assist/slug-translate-action.ts`: "Translate slug" on `slug` fields of type `internationalizedArraySlug`, from the first language in `supportedLanguages`.
- `src/sanity/assist/seo-generate-action.ts`: "Generate SEO title and description" on `page` and `homePage`. Adapt `SEO_CONTENT_FIELDS` to the reference fields that hold the page content (e.g. a hero).
