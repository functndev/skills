import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/lib/i18n/routing';
import { getLlmsTxt } from '@/lib/seo/get-llms-txt';

// Rendered once and refreshed with the Sanity cache tags, like the pages.
export const dynamic = 'force-static';
export const dynamicParams = false;

// The default locale's file is at the site root.
export function generateStaticParams() {
  return routing.locales
    .filter((locale) => locale !== routing.defaultLocale)
    .map((locale) => ({ locale }));
}

export async function GET(
  _request: Request,
  { params }: RouteContext<'/[locale]/llms.txt'>,
) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale) || locale === routing.defaultLocale) {
    notFound();
  }

  return new Response(await getLlmsTxt(locale), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
