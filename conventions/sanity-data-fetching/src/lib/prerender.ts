import { env } from '@/env';

/**
 * Whether `generateStaticParams` lists pages for prerendering. Vercel preview
 * deployments and `next dev` list none and render pages on first request, so
 * they only query Sanity for the pages someone opens.
 */
export function shouldPrerender() {
  return env.VERCEL_ENV !== 'preview' && env.NODE_ENV !== 'development';
}
