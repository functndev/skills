import { Metadata } from 'next';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { stegaClean } from 'next-sanity';
import { VisualEditing } from 'next-sanity/visual-editing';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import { DraftModeToastLoader } from '@/components/draft-mode-toast/draft-mode-toast-loader';
import { debouncedRefreshAction } from '@/components/draft-mode/debounced-refresh-action';
import { getSettings } from '@/lib/api/settings';
import { SITE_ORIGIN } from '@/lib/constants';
import { DraftModeLinkProvider } from '@/lib/i18n/link';
import { routing } from '@/lib/i18n/routing';
import { shouldPrerender } from '@/lib/prerender';
import { SanityLive } from '@/sanity/live';
import '@/styles/globals.css';

export async function generateMetadata({
  params,
}: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params;
  const settings = await getSettings(locale);
  // Draft Mode encodes stega characters into strings, which would show in the
  // `<title>`.
  const siteName = stegaClean(settings?.website?.siteName);

  return {
    // Lets metadata fields that need a URL (e.g. locale alternates) be relative.
    metadataBase: new URL(SITE_ORIGIN),
    // Pages without a title of their own, such as the 404 page, get the default.
    title: siteName
      ? { template: `%s | ${siteName}`, default: siteName }
      : undefined,
  };
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<'/[locale]'>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering
  setRequestLocale(locale);

  const { isEnabled } = await draftMode();

  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider>
          <DraftModeLinkProvider value={isEnabled}>
            {isEnabled && (
              <>
                <SanityLive action={debouncedRefreshAction} />
                <DraftModeToastLoader />
                <VisualEditing />
              </>
            )}
            {children}
          </DraftModeLinkProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

// Every page under `[locale]` is prerendered per locale listed here, so this is
// where prerendering is turned off; a page's own params can't do that.
export function generateStaticParams(): Awaited<
  LayoutProps<'/[locale]'>['params']
>[] {
  if (!shouldPrerender()) return [];

  return routing.locales.map((locale) => ({ locale }));
}
