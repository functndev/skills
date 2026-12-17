---
paths:
  - 'src/lib/api/**'
  - 'src/app/**/*.{ts,tsx}'
  - 'src/sanity/{client,live,token}.ts'
  - 'src/components/draft-mode*/**'
---

# Sanity data fetching

Depends on: sanity-groq, env-and-secrets

## Rules

- **Minimise Sanity API traffic.** Pages are static and cached, refreshed by cache tag. Weigh every data-fetching change against this.
- Keep `cacheComponents: false` in `next.config.ts`, even though `create-next-app` turns it on, and drop `partialPrefetching`, which Next 16 rejects without it.
- All `sanityFetch` calls live in `src/lib/api/<domain>.ts`; pages, components and routes call those functions. Functions take primitives (`locale`, `slug`), return `data`, and stay explicit: no shared option objects or helpers.
- Every fetch passes `tags: [SANITY_CACHE_TAG, '<documentType>', …]`, including the types its query dereferences by type (e.g. `'homePage'` for breadcrumbs).
- Rendered pages read settings only through `getSettings()`. Add fields to `settingsQuery` instead of writing another settings query.
- Prefer one query per page; project only rendered fields. No `...`, no unrestricted reference expansion.
- Non-rendered data (sitemap, `generateStaticParams`, `llms.txt`, manifest): `perspective: 'published'`, `stega: false`.
- Keep `(website)` routes static: no `cookies()`, `headers()` or `searchParams`.
- Use the one `client` from `src/sanity/client.ts` (`useCdn: true`, `perspective: 'published'`); derive variants with `client.withConfig()`. Don't change those two settings for page data; `defineLive` switches to drafts in Draft Mode.
- Keep stega off slugs (in the client's `stega.filter`), since stega characters break navigation. Run CMS strings through `stegaClean()` before using them outside rendered text: `<title>`, metadata, JSON-LD, comparisons.
- One read-only token, `SANITY_API_TOKEN`, serves `serverToken` and `browserToken` in `src/sanity/live.ts` and the Draft Mode enable route. Import it only from `src/sanity/token.ts` (`server-only`).
- Gate prerendering only in the `[locale]` layout's `generateStaticParams` with `shouldPrerender()` (`src/lib/prerender.ts`), never in a page's own `generateStaticParams`, which can't turn it off. Vercel previews and `next dev` then prerender nothing.
- `<SanityLive action={debouncedRefreshAction} />` only in Draft Mode, never for regular visitors. The action refreshes once per pause in live events, since each refresh re-runs every query on the page.
- Don't prefetch links in Draft Mode: there, prefetches aren't cached and every visible link queries the Sanity API. The project's `Link` (`@/lib/i18n/navigation`) handles it through `DraftModeLinkProvider` in the `[locale]` layout; don't use `next/link` or pass `prefetch` around it.
- Load Draft Mode–only client components through `next/dynamic` (see `draft-mode-toast-loader.tsx`): a client component the layout imports ships to every visitor even when it doesn't render, and `next-sanity/hooks` brings all of Visual Editing with it.
- `sanityFetch` caches indefinitely; the publish webhook (`src/app/api/revalidate/route.ts`) expires all of `SANITY_CACHE_TAG` with `revalidateTag(…, 'max')` (stale-while-revalidate). Don't revalidate per type.
- The webhook in sanity.io/manage: URL `https://<host>/api/revalidate/` **with** the trailing slash, `POST`, trigger on create/update/delete, no filter, projection `{_type, _id}`, secret = `SANITY_REVALIDATE_SECRET`, API version = `NEXT_PUBLIC_SANITY_API_VERSION`. Document it in the project README.
- The 404 page (`not-found.tsx`) renders `settings.notFoundPage`; never hard-code its text.

## Example

```ts
// src/lib/api/home-page.ts
export async function getHomePage(locale: string) {
  const { data } = await sanityFetch({
    query: homePageQuery,
    params: { locale },
    tags: [SANITY_CACHE_TAG, 'homePage'],
  });

  return data;
}
```

## Why

- Each distinct query is an uncached request per render, which is why settings go through one query.
- The webhook expires the site-wide tag rather than the document type's tag because queries dereference other types (sections, link targets), so a publish can change pages that aren't tagged with its type.
- Trailing slash: with `trailingSlash: true`, Next answers the URL without one with a 308, which turns the webhook's `POST` into a `GET`. No filter, because any published type can appear on a page.
- Previews and dev skip prerendering so they only query Sanity for the pages someone opens. In smaXtec, each preview build loaded every page, about 1,450 requests per build (smaXtec#408).
- Sanity has two monthly limits. Published content is cached and counts toward the larger one; drafts can't be cached and count toward the smaller one, which is the one projects go over. Almost all draft requests come from Live preview while someone edits: without the debounce, every open preview tab reloads the whole page about twice a second while an editor types. In smaXtec (Nov 2026), one editor caused 847 reloads in 25 minutes, and the 1.5 s debounce was estimated to save 64–87% (smaXtec#409, Dan's analysis in the 2026-11-25 Dev Weekly).
- When usage spikes, check which limit is over first, then download a week of request logs from the project's Usage tab in sanity.io/manage; they show where requests come from.

## Alternatives

- **Revalidating per document type or ID instead of the site-wide tag:** fewer pages regenerate after a publish, but every query has to tag each type it dereferences, and a missed tag shows stale content. DDSG (#486) clears the whole site about 65 times a day while editors work, and the Sanity Check WG ticket #55 proposes per-type tags. Not decided; see the roadmap in `functndev/skills` (`docs/roadmap.md`).
- **Cache Components** (`cacheComponents: true`, `'use cache'` with `cacheTag`): Next 16's new caching model, not evaluated yet. Data is dynamic unless marked cached, so the rules above (static routes, `sanityFetch` cached by tag, `shouldPrerender()`) and the reference code would have to change together. Revisit as one deliberate migration, not file by file.

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/sanity/client.ts`: the shared client with the stega filter. Adapt nothing.
- `src/sanity/live.ts`, `src/sanity/token.ts`: `defineLive` with the one token.
- `src/app/api/draft-mode/enable/route.ts`: Draft Mode entry for Presentation.
- `src/app/api/revalidate/route.ts`: the publish webhook.
- `src/components/draft-mode/debounced-refresh-action.ts`: the `SanityLive` action.
- `src/components/draft-mode-toast/*`: the Draft Mode toast and its `next/dynamic` loader (needs `sonner`).
- `src/lib/prerender.ts`: `shouldPrerender()`.
- `src/lib/constants.ts`: `SANITY_CACHE_TAG` and `SITE_ORIGIN` (per project).
- `src/lib/api/{home-page,pages,settings}.ts`: the fetch functions.
- `src/app/(website)/[locale]/layout.tsx`: locale check, Draft Mode components, prerender gate. Add fonts, analytics and body classes per project.
- `src/app/(website)/[locale]/{page.tsx,[...slug]/page.tsx,not-found.tsx}`: home, nested pages and the CMS-driven 404. Add the project's navbar, footer and hero.
- `src/components/ui/sections/{sections,text}.tsx`: the sections renderer with the minimal `sectionText`. Replace `text.tsx` with the project's sections.
