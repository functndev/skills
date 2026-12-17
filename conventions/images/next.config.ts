import createNextIntlPlugin from 'next-intl/plugin';

// Read directly, not through `@/env`: `next typegen` (in `types:check`) loads
// this file, and validating env here would make type checks fail without a
// `.env.local`. The app still validates them through `@/env` at runtime.
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? '';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? '';

const withNextIntl = createNextIntlPlugin({
  requestConfig: './src/lib/i18n/request.ts',
  experimental: {
    // Types the message strings, so dynamic values in messages are checked.
    // Per project: the default locale's messages file.
    createMessagesDeclaration: './src/messages/de.json',
  },
});

export default withNextIntl({
  // See `.claude/rules/sanity-data-fetching.md` (Alternatives).
  cacheComponents: false,
  // See `.claude/rules/links-and-pages.md`.
  trailingSlash: true,
  // Images are resized and re-encoded by Vercel Image Optimization
  // (`/_next/image`). Cropping happens earlier, in the Sanity source URL — see
  // `src/lib/media/sanity-image.ts`. Every width × format × quality combination
  // is a billed transformation, so the lists below are kept short.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: `/images/${projectId}/${dataset}/**`,
      },
    ],
    formats: ['image/avif', 'image/webp'],
    qualities: [75],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920, 2560],
    imageSizes: [64, 128, 256, 384],
    // Sanity asset URLs are content-addressed and the crop is part of the
    // source URL, so a cached transformation never goes stale.
    minimumCacheTTL: 2678400,
  },
});
