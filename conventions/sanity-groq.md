---
paths:
  - 'src/sanity/queries/**'
  - 'src/sanity/partials/**'
  - 'src/lib/types/sanity.types.ts'
  - 'sanity.cli.ts'
---

# GROQ

Depends on: sanity-data-fetching, i18n

## Rules

- Top-level queries in `src/sanity/queries/`, wrapped in `defineQuery()`, named by result (`pageBySlugQuery`). Write purpose-built queries rather than reusing a large one.
- Partials in `src/sanity/partials/`: `defineQuery()` template literals marked `// @sanity-typegen-ignore`, interpolated with `${…}`. End every partial with a comma, so it can be followed by more fields (GROQ allows trailing commas).
- No `...` in queries or partials. The one exception is Portable Text blocks (`blockMarksPartial`), whose shape the renderer needs whole.
- Make a partial when a fragment is reused or its type is needed as a prop. To get that type, add a key to the single `partialTypes` query in `src/lib/types/sanity.types.ts` (`"<key>": *[_type == "<type>"][0] { ${partial} }`) and use `SanityPartial<'<key>'>`. Don't make a separate const per key.
- When a schema field changes, update every query and partial that reads it.
- After any query, partial or schema change: `bun run sanity:generate:types` and commit the output. Never edit `src/sanity/typegen/` by hand.
- TypeGen reads `sanity.cli.ts`: `typegen.path` `./src/**/*.{ts,tsx,js,jsx}`, schema `./src/sanity/typegen/schema.json`, output `./src/sanity/typegen/query-types.ts`. The script is `sanity schema extract --force --path=src/sanity/typegen/schema.json && sanity typegen generate`.
- TypeGen only types `defineQuery()` literals it can read statically. `ROUTE_DATA_PARTIALS` builds Presentation's queries at runtime, so it stays a plain record and its results untyped; the typed counterparts are the `<type>RouteData` keys in `partialTypes`, which every routable type needs as well.

## Example

```ts
// src/sanity/partials/link.ts
// @sanity-typegen-ignore
export const linkPartial = defineQuery(`
  _id,
  _type,
  _type == 'page' => {
    ${slugRouteDataPartial}
    "title": title[language == $locale][0].value,
  },
`);
```

```tsx
// A component taking the partial's type
export function TextSection({ headline, cta }: SanityPartial<'text'>) {}
```

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `sanity.cli.ts`: CLI and TypeGen config; reads project ID and dataset from `.env`.
- `src/lib/types/sanity.types.ts`: `partialTypes` with the base keys, `SanityPartial`, `PortableTextValue`. Add a key per new partial whose type a component needs.
- `src/sanity/queries/{page,home-page,settings}.ts`: page by nested slug, all pages' route data, home page, settings. `settingsQuery` projects what the base schema and structured data need; add the project's menu and footer fields.
- `src/sanity/partials/{link,media-image,asset,block-marks}.ts`: base partials.
- `src/sanity/partials/sections.ts`: one branch per section type; starts with `sectionText`.
- `src/sanity/partials/section-text.ts`: the minimal `sectionText` partial.
