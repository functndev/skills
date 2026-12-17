import { MetadataRoute } from 'next';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { getSitemapData } from '@/lib/api/sitemap';
import { getHomePageHref, getPageHref, routing } from '@/lib/i18n/routing';
import { getAbsoluteUrl } from '@/lib/seo/get-absolute-url';

export async function generateSitemaps() {
  return routing.locales.map((locale) => ({ id: locale }));
}

export default async function sitemap(params: {
  id: Promise<Awaited<ReturnType<typeof generateSitemaps>>[number]['id']>;
}): Promise<MetadataRoute.Sitemap> {
  const locale = await params.id;

  if (!hasLocale(routing.locales, locale)) return notFound();

  const { homePage, pages } = await getSitemapData(locale);

  const sitemap: MetadataRoute.Sitemap = [];

  // ─── Home Page ─────────────────────────────────────────────────────────────
  if (homePage?.seo?.index !== false) {
    sitemap.push({
      url: getAbsoluteUrl(getHomePageHref(), locale),
      lastModified: homePage?._updatedAt,
    });
  }

  // ─── Page Documents ────────────────────────────────────────────────────────
  for (const page of pages) {
    if (page.seo?.index === false) continue;

    const href = getPageHref(page);
    if (!href) continue;

    sitemap.push({
      url: getAbsoluteUrl(href, locale),
      lastModified: page._updatedAt,
    });
  }

  // ─── [New Document Type] ───────────────────────────────────────────────────
  // Follow the same pattern: a fetch function from @/lib/api with { locale }, skip if seo?.index === false,
  // check the slug, resolve via getXxxHref(), push { url, lastModified }.

  return sitemap;
}
