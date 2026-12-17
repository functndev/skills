import { getPathname } from '@/lib/i18n/navigation';
import { getHomePageHref, routing } from '@/lib/i18n/routing';
import { Alternates } from '@/lib/types/seo.types';

export const getHomePageAlternates = <T extends boolean>(
  resolvePathname: T,
): Alternates<T> => {
  const alternates: Alternates<T> = {};
  for (const locale of routing.locales) {
    alternates[locale] = resolvePathname
      ? getPathname({ href: getHomePageHref(), locale })
      : getHomePageHref();
  }
  return alternates;
};
