import { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/structured-data/json-ld';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Sections } from '@/components/ui/sections/sections';
import { getAllPagesRouteData, getPageBySlug } from '@/lib/api/pages';
import { getPageSegments, routing } from '@/lib/i18n/routing';
import { getBaseMetadata } from '@/lib/seo/get-base-metadata';
import { getBreadcrumbStructuredData } from '@/lib/seo/get-breadcrumb-structured-data';
import { getBreadcrumbs } from '@/lib/seo/get-breadcrumbs';
import { getPageAlternates } from '@/lib/seo/get-page-alternates';

export default async function Page({
  params,
}: PageProps<'/[locale]/[...slug]'>) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) notFound();

  // Enable static rendering
  setRequestLocale(locale);

  const page = await getPageBySlug(locale, slug);

  if (!page) notFound();

  const t = await getTranslations('breadcrumb');
  const breadcrumbs = getBreadcrumbs(page, t('home'));
  const breadcrumbStructuredData = getBreadcrumbStructuredData(
    breadcrumbs,
    locale,
  );

  return (
    <>
      {breadcrumbStructuredData && <JsonLd data={breadcrumbStructuredData} />}
      <main id="main" tabIndex={-1} className="outline-none">
        <Breadcrumb items={breadcrumbs} className="px-page-gutter" />
        {page.sections && <Sections sections={page.sections} />}
      </main>
    </>
  );
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/[...slug]'>): Promise<Metadata> {
  const { locale, slug } = await params;

  const page = await getPageBySlug(locale, slug);

  if (!page) notFound();

  return await getBaseMetadata({
    seo: page.seo,
    alternates: getPageAlternates(page, true),
    fallbackTitle: page.title,
  });
}

// Runs once per locale from the layout's `generateStaticParams`, which is
// where prerendering is turned off.
export async function generateStaticParams({
  params: { locale },
}: {
  params: Awaited<LayoutProps<'/[locale]'>['params']>;
}): Promise<Awaited<PageProps<'/[locale]/[...slug]'>['params']>[]> {
  if (!hasLocale(routing.locales, locale)) return [];

  const pages = await getAllPagesRouteData(locale);

  return pages.flatMap((page) => {
    const segments = getPageSegments(page);

    return segments ? [{ locale, slug: segments }] : [];
  });
}
