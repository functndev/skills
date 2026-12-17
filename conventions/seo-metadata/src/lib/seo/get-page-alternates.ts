import { hasLocale } from 'next-intl';
import { getPathname } from '@/lib/i18n/navigation';
import { getPageHref, resolveSlug, routing } from '@/lib/i18n/routing';
import { SanityPartial } from '@/lib/types/sanity.types';
import { Alternates } from '@/lib/types/seo.types';

export const getPageAlternates = <T extends boolean>(
  data: SanityPartial<'pageAlternatesData'>,
  resolvePathname: T,
): Alternates<T> => {
  const languages: Alternates<T> = {};

  for (const { locale, slug } of data.alternates.slugs ?? []) {
    if (!hasLocale(routing.locales, locale)) continue;

    // Each ancestor contributes its slug in this locale, so a language
    // version links to the matching language versions of its parents.
    const ancestors = (data.alternates.ancestors ?? []).map((ancestor) => ({
      slug: resolveSlug(ancestor?.slugs, locale),
    }));

    const href = getPageHref({ slug, ancestors });

    if (!href) continue;

    languages[locale] = resolvePathname
      ? getPathname({
          href,
          locale,
        })
      : href;
  }

  return languages;
};
