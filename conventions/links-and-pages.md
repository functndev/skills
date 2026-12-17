---
paths:
  - 'src/**/*.tsx'
  - 'src/lib/i18n/**'
  - 'src/lib/seo/get-{breadcrumbs,absolute-url}.ts'
  - 'src/sanity/{constants,presentation,locations}.ts'
  - 'src/sanity/partials/{link,route-data,breadcrumbs}.ts'
  - 'src/sanity/queries/page.ts'
  - 'src/lib/api/pages.ts'
  - 'src/app/sitemap.ts'
---

# Links and pages

Depends on: i18n, sanity-groq

## Rules

- Pages nest up to `MAX_PAGE_DEPTH` via `parent`, served by `[...slug]`. Slugs are unique only among siblings.
- `MAX_PAGE_DEPTH` is spelled out level by level outside `src/sanity/constants.ts`. Changing it means changing all of: `pageBySlugQuery` and `getPageBySlug()` (`$parentSlug`, `$grandparentSlug`), `slugRouteDataPartial` and `slugAlternatesDataPartial` (`ancestors`), `breadcrumbsPartial`, the `/:locale/:slug+/` resolver in `src/sanity/presentation.ts`, and in `src/sanity/schemas/documents/page.ts` the `parent` field's filter and description and the preview's slug path.
- Read a page's URL only through `slugRouteDataPartial` (alternates: `slugAlternatesDataPartial`). Never join slugs by hand: use `getPageHref()`, `getPageSegments()`, `resolveSlug()`, `getAbsoluteUrl()`.
- `getPageHref()` returns `null` if any segment lacks a slug in that language: no URL, no sitemap entry, 404.
- Changing a parent changes the URL; there are no redirects.
- Breadcrumbs: `getBreadcrumbs()` + `Breadcrumb`. The JSON-LD trail comes from the same data via `getBreadcrumbStructuredData()`.
- Fields for buttons and menu items reference `LINK_REFERENCES` (a link document or a routable document) and project `linkPartial`; the label is the target's `title`.
- CMS links: spread `getLinkProps(item) ?? { href: '#' }` onto `Link`; never build the `href` yourself. Portable Text links use `getAnnotationLinkProps()`. `getHref()` only when you need the bare value.
- Internal non-CMS links use the `get*Href()` helpers. URLs have trailing slashes.
- Presentation resolves nested pages in `src/sanity/presentation.ts` (`mainDocuments`: the URL's slugs, reversed, matched like `pageBySlugQuery`) and lists each document's URLs per locale in `src/sanity/locations.ts` from `ROUTE_DATA_PARTIALS`. Keep the resolver's filter in step with `pageBySlugQuery`.
- Adding a routable document type: use the `new-routable-document-type` skill.

## Example

```tsx
const ctaProps = cta?.title ? getLinkProps(cta) : null;

{
  ctaProps && <Link {...ctaProps}>{cta.title}</Link>;
}
```

## Why

- Trailing slashes: `next.config.ts` sets `trailingSlash: true`; a URL without one gets a 308 redirect, which turns a webhook's `POST` into a `GET`.
- Presentation params can't be `null`, so its resolver passes a missing parent as `''`, where `pageBySlugQuery` gets `null`.

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/sanity/constants.ts`: `STUDIO_BASE_PATH`, `MAX_PAGE_DEPTH`, `ROUTABLE_DOCUMENT_TYPES`, `ROUTABLE_DOCUMENT_REFERENCES`, `LINK_REFERENCES`, `ROUTE_DATA_PARTIALS`, `PAGE_SECTION_REFERENCES` (starts with `sectionText`; add the project's section types).
- `src/sanity/partials/route-data.ts`: `singletonRouteDataPartial`, `slugRouteDataPartial`, `slugAlternatesDataPartial`.
- `src/sanity/partials/breadcrumbs.ts`: names and slugs of the trail.
- `src/sanity/presentation.ts`, `src/sanity/locations.ts`: Presentation tool with nested-page resolving and per-locale locations (needs `remeda`, `rxjs`).
- `src/lib/seo/get-breadcrumbs.ts`, `src/lib/seo/get-absolute-url.ts`: the breadcrumb trail and absolute URLs.
- `src/components/ui/breadcrumb.tsx`: an unstyled breadcrumb; style it to the design. Needs the `breadcrumb.label` and `breadcrumb.home` messages.

The href helpers (`getPageHref()`, `getLinkProps()`, …) are in `src/lib/i18n/routing.ts`, from the i18n convention's code.
