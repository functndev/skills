import { SITE_ORIGIN } from '@/lib/constants';
import { routing } from '@/lib/i18n/routing';

export async function GET() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routing.locales
  .map(
    (locale) => `  <sitemap>
    <loc>${new URL(`sitemap/${locale}.xml`, SITE_ORIGIN).toString()}</loc>
  </sitemap>`,
  )
  .join('\n')}
</sitemapindex>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
    },
  });
}
