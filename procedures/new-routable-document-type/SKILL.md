---
name: new-routable-document-type
description: Adds a new routable Sanity document type (a type with its own URL, like a page, article or event) end to end, from schema to route, sitemap and llms.txt. Use when asked to add a document type that gets its own page or URL.
---

# New routable document type

Read these rules first: `.claude/rules/sanity-schemas.md`, `sanity-groq.md`, `links-and-pages.md`, `i18n.md`, `sanity-data-fetching.md`, `seo-metadata.md`.

1. Schema with a `seo` field (`seoMetadata`), modelled on `page` → `src/sanity/schemas/index.ts` → `src/sanity/structure.ts`.
2. `ROUTABLE_DOCUMENT_TYPES` and `ROUTE_DATA_PARTIALS` in `src/sanity/constants.ts`.
3. `<type>BySlugQuery` (projecting `seoMetadataPartial`) and `all<Type>sRouteDataQuery`.
4. `<type>RouteData` / `<type>AlternatesData` in `partialTypes`; run TypeGen.
5. `get<Type>Href()`, a case in `getRoutableDocumentHref()` and a `routing.pathnames` entry (`src/lib/i18n/routing.ts`).
6. A branch in `src/sanity/partials/link.ts` that projects its `title`.
7. `src/lib/api/<domain>.ts` with tags `[SANITY_CACHE_TAG, '<type>']`.
8. Page under `src/app/(website)/[locale]/` with default export, `generateMetadata` through `getBaseMetadata()`, `generateStaticParams`.
9. Route in `src/sanity/presentation.ts` and its locations in `src/sanity/locations.ts`.
10. `sitemapQuery`, `src/app/sitemap.ts`, the tag in `getSitemapData()`, and `getLlmsTxt()` (title and SEO description).

If the project has `.claude/rules/editor-guide.md`, update the editor guide as it describes. Finish with `bun run format`, `bun run lint`, `bun run types:check` and `bun run sanity:schema:deploy`.
