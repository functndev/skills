---
paths:
  - 'src/sanity/schemas/**'
  - 'src/sanity/utils/**'
  - 'src/sanity/{config,structure,i18n}.ts'
  - 'src/app/(cms)/**'
  - 'sanity.config.ts'
---

# Sanity schemas

Depends on: i18n, sanity-groq, sanity-ai-assist

## Rules

- The Studio is embedded in the Next.js app at `/studio` (`STUDIO_BASE_PATH`), in the `(cms)` route group with its own root layout. All Studio config lives in `src/sanity/config.ts`; `sanity.config.ts` only re-exports it for the CLI.
- Plugins: structure, vision, internationalized array, presentation, media, AI Assist. Add others only with a reason in the PR.
- Schemas live in `src/sanity/schemas/{annotations,blocks,documents,objects,singletons}/`, registered in the matching list in `schemas/index.ts`. Type names are camelCase, files kebab-case.
- Singletons: add the schema to `singletons` in `schemas/index.ts` and a `createSingletonSidebarListItem()` entry in `structure.ts`. The config then hides them from "+" and allows only publish, discard and restore.
- Every new document type gets an entry in `structure.ts`. Keep the order: Web Pages (home page, routable types), Page Sections, Tools (link, media image, other referenced documents), then Settings last.
- Every document has an `internalName` string as its first field, used as the preview title. Editors use it to find documents in reference pickers.
- Sections are documents named `section<Name>`, referenced from `sections` on pages, never inline objects, so they can be reused across pages. A new section goes into `PAGE_SECTION_REFERENCES`, `schemas/index.ts` (`sections`) and the Page Sections group in `structure.ts`.
- Images: reference a `mediaImage` document (it holds the alt text, required in every language, and the caption). Never add an `image` field with its own alt text. Plain `image` fields are only for images that are never shown on the page (sharing image, logo for structured data).
- Buttons, menu items and similar point at `LINK_REFERENCES` (a `link` document or a routable document); the label is the target's `title`. Rich text links use the `annotationLink` annotation. Never add a URL or label field next to a button.
- Site-wide content (menus, footer, 404, SEO defaults, structured-data settings, llms.txt) goes into an object type on the `settings` singleton, in its own group. Structured-data objects (`websiteSettings`, `organizationSettings`) go in the `seo` group.
- Documents with many fields use groups plus `{ ...ALL_FIELDS_GROUP, hidden: true }`; SEO fields go in an `seo` group with a `seoMetadata` field.
- Each Portable Text field gets its own block type in `schemas/blocks/`, named after its field (`blockSectionAccordionAnswer`). Never share one.
- Validate localised fields with the helpers in `src/sanity/utils/`: `validateRequiredInAllLanguages` (or `…When` for conditional fields) for required ones, `warnAboveLengthInAllLanguages` with `.warning()` for soft length limits. Never `Rule.required()` on an `internationalizedArray*`: it passes when only one language is filled.
- Validation that depends on other documents (`validatePageParent`, slug uniqueness) reads drafts too, so unpublished changes count.
- AI Assist: every field opts in (`translateAction: true`) or out (`exclude: true`); see `sanity-ai-assist.md`.
- After schema changes: `bun run sanity:schema:deploy` (AI Assist needs the deployed schema).
- Field descriptions are for the editor: one short line with what the field is, a format or size that matters (`A portrait at 4:5, at least 672 × 840 px.`), or `Optional.`. Design, accessibility or implementation reasons go in the PR description.

## Example

```ts
defineField({
  name: 'image',
  type: 'reference',
  to: [{ type: 'mediaImage' }],
  description: 'A landscape image at 3:2, at least 1440 px wide.',
  options: { aiAssist: { exclude: true } },
}),
defineField({
  name: 'cta',
  type: 'reference',
  to: LINK_REFERENCES,
  description: 'Optional. The label is the page’s name or the link’s title.',
  options: { aiAssist: { exclude: true } },
}),
```

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `sanity.config.ts`: re-exports the Studio config for the Sanity CLI. Copy as is.
- `src/app/(cms)/studio/`: the embedded Studio route and its bare root layout. Copy as is.
- `src/sanity/config.ts`: plugins, singleton handling, form settings. Imports `assist.ts`, `presentation.ts` and `constants.ts` from other conventions.
- `src/sanity/structure.ts`: the desk structure. Add the project's section types.
- `src/sanity/media.ts`: media library plugin with credit lines.
- `src/sanity/schemas/index.ts`: registers all types. Add the project's sections, objects and blocks.
- `src/sanity/schemas/documents/page.ts`: nestable page with localised name and slug, sections and SEO.
- `src/sanity/schemas/documents/link.ts`: internal or external link with its own label.
- `src/sanity/schemas/documents/media-image.ts`: image with alt text and caption.
- `src/sanity/schemas/documents/section-text.ts`: a minimal example section. Replace with the project's sections.
- `src/sanity/schemas/singletons/home-page.ts`, `settings.ts`: home page and site settings.
- `src/sanity/schemas/objects/`: settings objects. `main-menu*`, `footer*` and `not-found` are skeletons to fit to the design; `seo-metadata`, `seo-defaults`, `website`, `organization`, `llms` are complete (adapt the country default in `organization`).
- `src/sanity/schemas/annotations/link.tsx`: rich text link to a page, link document or URL.
- `src/sanity/schemas/blocks/block-settings-llms.tsx`: rich text for the llms.txt settings.
- `src/sanity/utils/`: singleton sidebar item, page parent validation, `validateRequiredInAllLanguages`, `warnAboveLengthInAllLanguages` (incl. the SEO title limit that accounts for the site name).
