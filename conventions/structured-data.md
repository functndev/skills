---
paths:
  - 'src/lib/seo/get-*-structured-data.ts'
  - 'src/components/structured-data/**'
---

# Structured data

JSON-LD via `JsonLd` (`src/components/structured-data/json-ld.tsx`), typed with `schema-dts`.

Depends on: links-and-pages, sanity-data-fetching, seo-metadata

## Rules

- Render JSON-LD only through `JsonLd`, never a hand-written `<script>`.
- Home page: one `@graph` from `getHomeStructuredData()` (`src/lib/seo/`). New nodes are builders returning a node without `@context`, or `null` when required data is missing. Leave empty optional fields out (`undefined`), never output empty strings or arrays.
- Other pages: one `WithContext<…>` per thing (breadcrumbs from `getBreadcrumbStructuredData()`), rendered next to the content it describes.
- FAQs: a section whose items are questions and answers gets an editor toggle (`isFaq`, default off). When it's on, render `getFaqStructuredData()` from the same items the section shows, never from separate fields.
- `url` and `@id` come from `SITE_ORIGIN` and `getAbsoluteUrl()`, never the CMS; reference the organization with `ORGANIZATION_ID`.
- CMS data comes from `settingsQuery` (`settings.organization`, `settings.website`). New site-wide fields go in the settings `seo` group. Run the data through `stegaClean()` first.

## Example

```tsx
const homeStructuredData = getHomeStructuredData(stegaClean(settings), locale);

return (
  <>
    {homeStructuredData && <JsonLd data={homeStructuredData} />}
    {/* … */}
  </>
);
```

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/components/structured-data/json-ld.tsx`: the `JsonLd` component; escapes `<` so CMS content can't close the script.
- `src/lib/seo/get-organization-structured-data.ts`: `Organization` node and `ORGANIZATION_ID`; `null` without name or logo.
- `src/lib/seo/get-website-structured-data.ts`: `WebSite` node per locale, publisher references the organization.
- `src/lib/seo/get-home-structured-data.ts`: the home page `@graph`. Add project nodes here.
- `src/lib/seo/get-breadcrumb-structured-data.ts`: `BreadcrumbList` from `getBreadcrumbs()` (`links-and-pages`).
- `src/lib/seo/get-faq-structured-data.ts`: `FAQPage` from question/answer items (answers as Portable Text); `null` when none are complete.
