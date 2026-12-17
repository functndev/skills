import { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { stegaClean } from 'next-sanity';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/structured-data/json-ld';
import { Sections } from '@/components/ui/sections/sections';
import { getHomePage } from '@/lib/api/home-page';
import { getSettings } from '@/lib/api/settings';
import { routing } from '@/lib/i18n/routing';
import { getBaseMetadata } from '@/lib/seo/get-base-metadata';
import { getHomePageAlternates } from '@/lib/seo/get-home-page-alternates';
import { getHomeStructuredData } from '@/lib/seo/get-home-structured-data';

export default async function Page({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  // Enable static rendering
  setRequestLocale(locale);

  const [page, settings] = await Promise.all([
    getHomePage(locale),
    getSettings(locale),
  ]);

  if (!page) notFound();

  // Draft Mode encodes stega characters into strings, which would end up in
  // the JSON-LD.
  const homeStructuredData = getHomeStructuredData(
    stegaClean(settings),
    locale,
  );

  return (
    <>
      {homeStructuredData && <JsonLd data={homeStructuredData} />}
      <main id="main" tabIndex={-1} className="outline-none">
        {page.sections && <Sections sections={page.sections} />}
      </main>
    </>
  );
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;

  const page = await getHomePage(locale);

  if (!page) notFound();

  return await getBaseMetadata({
    seo: page.seo,
    alternates: getHomePageAlternates(true),
  });
}
