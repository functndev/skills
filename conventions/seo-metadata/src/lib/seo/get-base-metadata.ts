import type { Locale } from 'next-intl';
import { getLocale } from 'next-intl/server';
import { stegaClean } from 'next-sanity';
import { Metadata } from 'next/types';
import { getSettings } from '@/lib/api/settings';
import { routing } from '@/lib/i18n/routing';
import { getSanityOpenGraphImage } from '@/lib/media/sanity-image';
import { SanityPartial } from '@/lib/types/sanity.types';
import { Alternates } from '@/lib/types/seo.types';

/** Open Graph wants a territory with the language. */
// Per project: one entry per locale in `routing.locales`.
const OPEN_GRAPH_LOCALES = {
  de: 'de_AT',
  en: 'en_GB',
} satisfies Record<Locale, string>;

export const getBaseMetadata = async (data: {
  seo: SanityPartial<'seoMetadata'> | null;
  alternates: Alternates<true>;
  /** Used when the SEO title is empty. */
  fallbackTitle?: string | null;
}): Promise<Metadata> => {
  const locale = await getLocale();
  // Draft Mode encodes stega characters into strings, which would end up in
  // the tags.
  const seo = stegaClean(data.seo);
  const fallbackTitle = stegaClean(data.fallbackTitle);
  const settings = stegaClean(await getSettings(locale));

  const title = seo?.title ?? fallbackTitle;
  const postfixTitle = seo?.titlePostfix ?? true;
  const description =
    seo?.description ?? settings?.seoDefaults?.description ?? undefined;
  const image = getSanityOpenGraphImage(
    seo?.image?.asset ? seo.image : settings?.seoDefaults?.image,
  );
  const canonical = data.alternates[locale];
  const defaultLocaleUrl = data.alternates[routing.defaultLocale];

  return {
    // Without any title, the key is left out so the layout's default title
    // applies. Next treats a `title` key set to `null` or `undefined` as empty.
    ...(title && { title: postfixTitle ? title : { absolute: title } }),
    description,
    openGraph: {
      type: 'website',
      url: canonical,
      siteName: settings?.website?.siteName ?? undefined,
      locale: OPEN_GRAPH_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale && data.alternates[other])
        .map((other) => OPEN_GRAPH_LOCALES[other]),
      title: seo?.sharingTitle ?? title ?? undefined,
      description: seo?.sharingDescription ?? description,
      images: image ?? undefined,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
    },
    robots: {
      index: seo?.index ?? true,
      follow: seo?.follow ?? true,
    },
    alternates: {
      // Search engines send visitors whose language has no version to the
      // default locale's.
      languages: defaultLocaleUrl
        ? { ...data.alternates, 'x-default': defaultLocaleUrl }
        : data.alternates,
      canonical,
    },
  };
};
