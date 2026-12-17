---
paths:
  - 'src/**/*.tsx'
  - 'src/assets/**'
  - 'src/lib/media/**'
  - 'src/app/manifest.ts'
  - 'next.config.ts'
  - 'public/**'
---

# Images

Depends on: sanity-groq

## Rules

- Sanity images go through `SanityImage`, never `<img>` or `next/image` with a Sanity URL.
- `SanityImage` layouts: `cover` (fills a `relative` parent; heroes and changing ratios), `aspect` + `aspectRatio`, `intrinsic` (default). Always pass `sizes` unless the image is small and fixed.
- Crop in the Sanity source URL (`getSanityImageSource()`), resize in Vercel Image Optimization. Never add width or format parameters to the Sanity URL by hand.
- Local images: `src/assets/`, statically imported into `next/image`.
- Keep the allowed widths, formats and qualities in `next.config.ts` short, and `remotePatterns` scoped to the project's own project ID and dataset.
- OG images: `getSanityOpenGraphImage()`.
- Favicons and app icons: `favicon.ico`, `icon.svg` and `apple-icon.png` live at the top level of `src/app/` (Next ignores `favicon.ico` inside a route group); the PNGs `manifest.ts` lists live in `public/`. Replace the files, keep the names.

## Example

```tsx
<SanityImage media={media} layout="cover" sizes="100vw" preload />
```

## Why

- Vercel bills every width × format × quality combination as a separate image transformation.
- One source URL per image and ratio: Vercel fetches it from Sanity once and serves every width from its cache.

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/lib/media/sanity-image.ts`: source URL and dimensions after crop/hotspot, hotspot `object-position`, 1200×630 OG image. Adapt `MAX_SOURCE_WIDTH` if `deviceSizes` changes.
- `src/components/ui/sanity-image.tsx`: the `SanityImage` component for `mediaImage` documents, with LQIP blur and the Visual Editing overlay. Uses `@/lib/cn`, `SanityPartial<'mediaImage'>` and `STUDIO_BASE_PATH`.
- `next.config.ts`: the whole file: image settings (`remotePatterns` from `env`), `trailingSlash` (rule in `links-and-pages`), the next-intl plugin with `createMessagesDeclaration`. Adapt the default locale's messages file.
