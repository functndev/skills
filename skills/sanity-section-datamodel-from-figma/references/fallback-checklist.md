# Fallback checklist: adding a new section type

Use this only if `AGENTS.md` is missing or doesn't document the "Add a new
section type" workflow. It's a condensed version of the conventions this repo
was actually using as of the Accordion section build — re-derive from the
current codebase if anything here looks stale (e.g. a schema file that no
longer matches what's described).

## Naming conventions

| Category         | `name` / `type` pattern         | Example                             |
| ---------------- | ------------------------------- | ----------------------------------- |
| Document         | `kebab-case`                    | `page`, `media.image`               |
| Section document | `section.camelCase`             | `section.text`, `section.textMedia` |
| Object           | `kebab-case` or `category.name` | `seo.page`, `customerLocation`      |

## Internationalization field types

Multi-language fields use `sanity-plugin-internationalized-array` types:

-   `internationalizedArrayString` — short text (headings, titles)
-   `internationalizedArrayText` — multi-line plain text (no rich formatting)
-   `internationalizedArrayBlock.simple` — Portable Text (rich formatting, links)
-   `internationalizedArrayImage` — images
-   `internationalizedArraySlug` — slugs (validate with `validateInternationalizedSlug`)

Pick `internationalizedArrayText` unless the design or the user's brief clearly
calls for rich text (bold/links/lists inside the field) — check with the user
if it's ambiguous rather than defaulting to the richer type.

## Schema — section document

```ts
// src/sanity/schemas/documents/section-my-section.ts
import { defineArrayMember, defineField, defineType } from "sanity";

export const mySectionSchema = defineType({
    name: "section.mySectionName",
    title: "My Section",
    type: "document",
    icon: () => "🧩",
    groups: [{ name: "content", title: "Content" }],
    fields: [
        defineField({ name: "name", title: "Internal name", type: "string" }),
        defineField({
            name: "heading",
            title: "Heading",
            type: "internationalizedArrayString",
            validation: (Rule) => Rule.required(),
            group: "content",
        }),
        // ...other section-level fields
        defineField({
            name: "items",
            title: "Items",
            type: "array",
            of: [defineArrayMember({ type: "myItemObjectName" })],
            group: "content",
        }),
    ],
    preview: { select: { title: "name" } },
});
```

Note: `Rule.required()` is a Studio-time validation only — Sanity's schema
typegen extraction (`npm run sanity:generate:types`) does **not** mark
required fields as non-optional in the generated TypeScript types. Seeing
`optional: true` in `src/sanity/typegen/schema.json` for a required field is
expected, not a bug.

## Schema — repeatable item object (if applicable)

```ts
// src/sanity/schemas/objects/my-item-object-name.ts
import { defineField, defineType } from "sanity";

export const myItemObjectSchema = defineType({
    name: "myItemObjectName",
    title: "My Item",
    type: "object",
    icon: () => "🧩",
    fields: [
        defineField({
            name: "title",
            title: "Title",
            type: "internationalizedArrayString",
            validation: (Rule) => Rule.required(),
        }),
        defineField({
            name: "text",
            title: "Text",
            type: "internationalizedArrayText",
        }),
        defineField({
            name: "media",
            title: "Media",
            type: "reference",
            to: [{ type: "media.image" }],
        }),
        defineField({
            name: "link",
            title: "Link",
            type: "reference",
            to: [{ type: "link" }],
        }),
    ],
    preview: { select: { title: "title.0.value" } },
});
```

## Registration

```ts
// src/sanity/schemas/index.ts
import { mySectionSchema } from "./documents/section-my-section";
import { myItemObjectSchema } from "./objects/my-item-object-name";

const objects = [, /* ...existing */ myItemObjectSchema];
const sections = [, /* ...existing */ mySectionSchema];
```

```ts
// src/sanity/constants.ts — keep this array alphabetical by type name
export const PAGE_SECTION_REFERENCES: TypeReference[] = [
    // ...existing
    { type: "section.mySectionName" },
];
```

```ts
// src/sanity/structure.ts — under the "Page Content" divider, alphabetical
S.documentTypeListItem('section.mySectionName'),
```

## GROQ partials

```ts
// src/sanity/partials/section-my-section.ts
import { defineQuery } from "next-sanity";
import { myItemPartial } from "@/sanity/partials/my-item-object-name"; // if applicable

// @sanity-typegen-ignore
export const mySectionPartial = defineQuery(`
  _id,
  _type,
  name,
  "heading": coalesce(heading[_key == $locale][0].value, heading[_key == $fallbackLocale][0].value),
  items[] {
    ${myItemPartial}
  },
`);
```

```ts
// src/sanity/partials/sections.ts
import { mySectionPartial } from "@/sanity/partials/section-my-section";

export const sectionsPartial = defineQuery(`
  _id,
  _type,
  // ...existing branches
  _type == "section.mySectionName" => {
    ${mySectionPartial}
  }
`);
```

References inside an item partial (media/link) follow the same coalesce +
dereference pattern:

```ts
// src/sanity/partials/my-item-object-name.ts
export const myItemPartial = defineQuery(`
  "title": coalesce(title[_key == $locale][0].value, title[_key == $fallbackLocale][0].value),
  "text": coalesce(text[_key == $locale][0].value, text[_key == $fallbackLocale][0].value),
  media->{ _type, ${mediaImagePartial} },
  link->{ ${linkPartial} },
`);
```

## Typegen registration

```ts
// src/lib/types/sanity.types.ts
import { mySectionPartial } from "@/sanity/partials/section-my-section";

const partialTypes = defineQuery(`{
  // ...existing
  "mySection": *[_type == "section.mySectionName" ][0] {
    ${mySectionPartial}
  },
}`);

// near the bottom of the file
export type MySectionSection = Extract<
    Section,
    { _type: "section.mySectionName" }
>;
export type MySectionItem = NonNullable<MySectionSection["items"]>[number];
```

Then run `npm run sanity:generate:types`, `npm run types:check`, `npm run lint`,
and `npm run format <touched files>` (not repo-wide).
