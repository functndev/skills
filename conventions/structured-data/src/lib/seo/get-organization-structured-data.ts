import type { ContactPoint, Organization } from 'schema-dts';
import { SITE_ORIGIN } from '@/lib/constants';
import { getSanityImageSource } from '@/lib/media/sanity-image';
import type { SettingsQueryResult } from '@/sanity/typegen/query-types';

type OrganizationData = NonNullable<SettingsQueryResult>['organization'];

/** The `@id` other structured data uses to reference the organization. */
export const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;

/**
 * Maps the organization settings to a schema.org `Organization` node. Returns
 * `null` when the name or logo is missing, since search engines need both.
 * Empty optional fields are left out.
 */
export function getOrganizationStructuredData(
  organization: OrganizationData,
): Organization | null {
  const logo = getSanityImageSource(organization?.logo)?.src;

  if (!organization?.name || !logo) return null;

  const { address } = organization;
  const hasAddress = !!address && Object.values(address).some(Boolean);

  const contactPoints = (organization.contactPoints ?? []).flatMap(
    (contactPoint): ContactPoint[] =>
      contactPoint.contactType
        ? [
            {
              '@type': 'ContactPoint',
              contactType: contactPoint.contactType,
              email: contactPoint.email ?? undefined,
              telephone: contactPoint.telephone ?? undefined,
              availableLanguage: contactPoint.availableLanguage?.length
                ? contactPoint.availableLanguage
                : undefined,
            },
          ]
        : [],
  );

  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    url: SITE_ORIGIN,
    name: organization.name,
    legalName: organization.legalName ?? undefined,
    description: organization.description ?? undefined,
    logo,
    sameAs: organization.sameAs?.length ? organization.sameAs : undefined,
    address: hasAddress
      ? {
          '@type': 'PostalAddress',
          streetAddress: address.streetAddress ?? undefined,
          postalCode: address.postalCode ?? undefined,
          addressLocality: address.addressLocality ?? undefined,
          addressRegion: address.addressRegion ?? undefined,
          addressCountry: address.addressCountry ?? undefined,
        }
      : undefined,
    contactPoint: contactPoints.length ? contactPoints : undefined,
    vatID: organization.vatID ?? undefined,
    foundingDate: organization.foundingDate ?? undefined,
  };
}
