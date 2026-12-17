---
paths:
  - 'src/app/**/page.tsx'
  - 'src/app/**/layout.tsx'
  - 'src/app/{sitemap,robots,manifest}.ts'
  - 'src/app/**/{sitemap_index.xml,llms.txt}/route.ts'
  - 'src/lib/seo/get-{base-metadata,page-alternates,home-page-alternates,llms-txt}.ts'
  - 'src/sanity/partials/seo.ts'
---

# SEO metadata

Page metadata, sitemaps, `robots.txt`, `llms.txt` and the web manifest.

Depends on: sanity-groq, links-and-pages, i18n

## Rules

- Every routable document type has a `seo` field of type `seoMetadata`, projected with `seo { ${seoMetadataPartial} }`.
- A page's `generateMetadata` returns `getBaseMetadata({ seo, alternates, fallbackTitle })`; never assemble `Metadata` by hand. Pass `fallbackTitle` (the document's title) everywhere except the home page, which falls back to the site name.
- The `[locale]` layout sets `metadataBase: new URL(SITE_ORIGIN)` and the title `{ template: '%s | <siteName>', default: siteName }`. `seo.titlePostfix: false` makes the title absolute.
- Empty description and OG image fall back to `settings.seoDefaults`; empty sharing title and description fall back to the search ones. Add new site-wide fallbacks to `seoDefaults`, not to code.
- Alternates come from `getPageAlternates()` / `getHomePageAlternates()`: only locales where the document has a URL. Canonical is the current locale's alternate; `x-default` is the default locale's.
- `robots` comes from `seo.index` and `seo.follow` (both default `true`). A document with `index: false` is left out of the sitemaps and `llms.txt`.
- One sitemap per locale (`generateSitemaps`), listed by `/sitemap_index.xml`, which `robots.ts` names. A new routable document type adds its loop at the marked place in `src/app/sitemap.ts`.
- `llms.txt`: the default locale's at the site root, the others at `/<locale>/llms.txt`. Content comes from Settings → LLMs and the indexed pages' SEO descriptions.
- Run every CMS value through `stegaClean()` before it reaches metadata, the manifest or any route that isn't a rendered page.
- Absolute URLs come from `getAbsoluteUrl()` or `SITE_ORIGIN`, never from the CMS or the request.

## Example

```ts
export async function generateMetadata(
  props: PageProps<'/[locale]/[...slug]'>,
): Promise<Metadata> {
  const { locale, slug } = await props.params;
  const page = await getPageBySlug(locale, slug);
  if (!page) notFound();

  return getBaseMetadata({
    seo: page.seo,
    alternates: getPageAlternates(page, true),
    fallbackTitle: page.title,
  });
}
```

## Why

- `stegaClean()`: in Draft Mode, strings carry invisible stega characters that would end up in `<title>`, OG tags and JSON.
- `x-default` = default locale: visitors whose language has no version get the default locale's.

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/lib/seo/get-base-metadata.ts`: `getBaseMetadata()` with the fallbacks above. Adapt `OPEN_GRAPH_LOCALES` (one territory per locale).
- `src/lib/seo/get-page-alternates.ts`, `src/lib/seo/get-home-page-alternates.ts`: hreflang maps per document, as hrefs or resolved pathnames.
- `src/lib/types/seo.types.ts`: the `Alternates` type.
- `src/lib/seo/get-llms-txt.ts`: builds a locale's `llms.txt`. Needs the messages `llms.pages` and `llms.otherLanguages`, and `getLlmsTxtSettings()` in `src/lib/api/settings.ts`.
- `src/app/llms.txt/route.ts`, `src/app/(website)/[locale]/llms.txt/route.ts`: the default locale's and the other locales' files.
- `src/app/sitemap.ts`, `src/app/sitemap_index.xml/route.ts`: per-locale sitemaps and their index.
- `src/lib/api/sitemap.ts`, `src/sanity/queries/sitemap.ts`: `getSitemapData()`, the published pages of a locale for the sitemap and `llms.txt`.
- `src/app/robots.ts`: disallows the Studio, names the sitemap index.
- `src/app/manifest.ts`: name from Settings. Adapt `theme_color`, `background_color` and the icons in `public/`; needs `getManifestSettings()` in `src/lib/api/settings.ts`.
- `src/sanity/partials/seo.ts`: `seoMetadataPartial`.
- `src/sanity/queries/llms.ts`, `src/sanity/queries/manifest.ts`: the settings these routes read.
