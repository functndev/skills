import type { Locale } from 'next-intl';
import type { Graph, Thing } from 'schema-dts';
import { getOrganizationStructuredData } from '@/lib/seo/get-organization-structured-data';
import { getWebsiteStructuredData } from '@/lib/seo/get-website-structured-data';
import type { SettingsQueryResult } from '@/sanity/typegen/query-types';

/**
 * Builds the structured data graph of a locale's home page: the organization
 * and the website, which references it. Returns `null` when there is nothing
 * to render.
 */
export function getHomeStructuredData(
  data: SettingsQueryResult,
  locale: Locale,
): Graph | null {
  const organization = getOrganizationStructuredData(
    data?.organization ?? null,
  );
  const website = getWebsiteStructuredData(data?.website ?? null, locale, {
    hasOrganization: !!organization,
  });

  const nodes: Thing[] = [];
  if (organization) nodes.push(organization);
  if (website) nodes.push(website);

  if (!nodes.length) return null;

  return { '@context': 'https://schema.org', '@graph': nodes };
}
