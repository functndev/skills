---
name: new-section-type
description: Adds a new page section type in this project's structure, from the Sanity schema to the React component wired into the sections renderer. Use when adding a section type (accordion, cards, testimonials…), once its field plan is agreed.
---

# New section type

Read these rules first: `.claude/rules/sanity-schemas.md`, `sanity-groq.md`, `i18n.md`, `components.md`, `styling.md`.

Below, `<name>` is the camelCase name (`textMedia`), `<Name>` the PascalCase name and `<file>` the kebab-case file name (`text-media`).

## Data model

1. Schema in `src/sanity/schemas/documents/section-<file>.ts`: a document named `section<Name>`, with an `internalName` string (AI Assist excluded) as its preview title.
2. Repeatable items are a named object type in `src/sanity/schemas/objects/`, not an inline object.
3. Links are references to `LINK_REFERENCES`; images are references to the `mediaImage` document. Neither is an inline field.
4. Register the schema, item objects and Portable Text block types in `src/sanity/schemas/index.ts`.
5. Add `{ type: 'section<Name>' }` to `PAGE_SECTION_REFERENCES` in `src/sanity/constants.ts`.
6. Add `S.documentTypeListItem('section<Name>')` under "Page Sections" in `src/sanity/structure.ts`. Nothing breaks without it, but editors can't find the type.

## Queries and types

7. Partial `<name>Partial` in `src/sanity/partials/section-<file>.ts`, starting with `_id, _type`.
8. A `_type == "section<Name>" => { ${<name>Partial} }` branch in `sectionsPartial` (`src/sanity/partials/sections.ts`).
9. `"<name>": *[_type == "section<Name>"][0] { ${<name>Partial} }` in `partialTypes` (`src/lib/types/sanity.types.ts`), then `bun run sanity:generate:types`.

`Rule.required()` only validates in the Studio; TypeGen still types required fields as optional. That's expected.

## Component

10. `src/components/ui/sections/<file>.tsx`, with props typed as `SanityPartial<'<name>'>`. Handle `null` for every localised field.
11. A `case 'section<Name>'` in `src/components/ui/sections/sections.tsx`.

## Finish

If the project has `.claude/rules/editor-guide.md`, update the editor guide as it describes. Then run `bun run format`, `bun run lint`, `bun run types:check` and `bun run sanity:schema:deploy`.
