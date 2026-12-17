import type { Locale } from 'next-intl';
import type { WebSite } from 'schema-dts';
import { getHomePageHref } from '@/lib/i18n/routing';
import { getAbsoluteUrl } from '@/lib/seo/get-absolute-url';
import { ORGANIZATION_ID } from '@/lib/seo/get-organization-structured-data';
import type { SettingsQueryResult } from '@/sanity/typegen/query-types';

type WebsiteData = NonNullable<SettingsQueryResult>['website'];

/**
 * Maps the website settings to a schema.org `WebSite` node for one locale's
 * home page. Returns `null` without a site name. The publisher references the
 * organization node, so it is only set when that node is part of the same
 * graph.
 */
export function getWebsiteStructuredData(
  website: WebsiteData,
  locale: Locale,
  { hasOrganization }: { hasOrganization: boolean },
): WebSite | null {
  if (!website?.siteName) return null;

  const url = getAbsoluteUrl(getHomePageHref(), locale);

  return {
    '@type': 'WebSite',
    '@id': `${url}#website`,
    url,
    name: website.siteName,
    alternateName: website.alternateName?.length
      ? website.alternateName
      : undefined,
    inLanguage: locale,
    publisher: hasOrganization ? { '@id': ORGANIZATION_ID } : undefined,
  };
}
