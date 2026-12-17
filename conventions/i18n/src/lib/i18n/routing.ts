import { defineRouting } from 'next-intl/routing';
import { ROUTABLE_DOCUMENT_TYPES } from '@/sanity/constants';
import { SanityPartial } from '../types/sanity.types';
import { InternalLinkHref, LinkHref, LinkProps } from './navigation';

export const routing = defineRouting({
  // Disable automatic alternate links because we generate alternates based on
  // Sanity data
  alternateLinks: false,

  // Per project: the routing locales. A list of all locales that are supported
  locales: ['de', 'en'],

  // Per project: used when no locale matches
  defaultLocale: 'de',

  // This pathnames definition doesn't do much currently. But it will become
  // useful when you want to translate hardcoded URL sections.
  pathnames: {
    '/': '/',
    '/[...slug]/': '/[...slug]/',
  },
});

/**
 * Resolves a `href`for the home page that can be passed
 * to `<Link href={...}>`.
 */
export const getHomePageHref = (): InternalLinkHref => {
  return { pathname: '/' };
};

/** Picks the slug for a locale from a list of localised slugs. */
export const resolveSlug = (
  slugs: { locale: string | null; slug: string | null }[] | null | undefined,
  locale: string,
): string | null => slugs?.find((item) => item.locale === locale)?.slug ?? null;

/**
 * The path segments of a page: its ancestors' slugs from the outermost one
 * inwards, followed by its own slug. Returns `null` when any of them is
 * missing, because the page then has no valid URL.
 */
export const getPageSegments = (
  page: Pick<SanityPartial<'pageRouteData'>, 'slug' | 'ancestors'>,
): string[] | null => {
  const slugs = [
    ...page.ancestors.map((ancestor) => ancestor?.slug),
    page.slug,
  ];
  const segments = slugs.filter((slug): slug is string => !!slug);

  return segments.length === slugs.length ? segments : null;
};

/**
 * Accepts a page document and resolves it to a `href` value that can be passed
 * to `<Link href={...}>`. The path contains the slugs of all its ancestors.
 */
export const getPageHref = (
  page: Pick<SanityPartial<'pageRouteData'>, 'slug' | 'ancestors'>,
): InternalLinkHref | null => {
  const segments = getPageSegments(page);

  if (!segments) return null;

  return {
    pathname: '/[...slug]/',
    params: { slug: segments },
  };
};

/**
 * When adding a new routable document type, you will need to create a utility
 * function to create a href correctly and then add it to this switch statement...
 */
export const getRoutableDocumentHref = (
  item: SanityPartial<'homePageRouteData'> | SanityPartial<'pageRouteData'>,
): InternalLinkHref | null => {
  switch (item._type) {
    case 'homePage': {
      return getHomePageHref();
    }
    case 'page': {
      return getPageHref(item);
    }
  }
};

/** Whether a URL from the CMS is a valid external link target. */
const isExternalUrl = (url: string) => /^(https?:\/\/|mailto:|tel:)/.test(url);

/**
 * Accepts a link document and resolves it to a `href` value that can be passed
 * to `<Link href={...}>`.
 */
export const getLinkHref = (link: SanityPartial<'link'>): LinkHref | null => {
  switch (link.type) {
    case 'internal':
      return link.internalLink
        ? getRoutableDocumentHref(link.internalLink)
        : null;
    case 'external':
      return link.externalUrl && isExternalUrl(link.externalUrl)
        ? link.externalUrl
        : null;
    default:
      return null;
  }
};

/**
 * Accepts any routable document, or a link document and resolves it to a `href`
 * value that can be passed to `<Link href={...}>`.
 */
export const getHref = (
  item:
    | SanityPartial<'homePageRouteData'>
    | SanityPartial<'pageRouteData'>
    | SanityPartial<'link'>,
): LinkHref | null => {
  if (item._type === 'link') {
    return getLinkHref(item);
  }

  return getRoutableDocumentHref(item);
};

/**
 * Accepts any routable document, or a link document and resolves it to the
 * props to spread onto `<Link>`: the `href`, plus `target` and `rel` for the
 * link document's "open in a new window" and "no follow" options. Returns
 * `null` when no valid `href` can be resolved.
 */
export const getLinkProps = (
  item: Parameters<typeof getHref>[0],
): Pick<LinkProps, 'href' | 'target' | 'rel'> | null => {
  const href = getHref(item);

  if (href === null) return null;
  if (item._type !== 'link') return { href };

  const rel = [
    item.noFollow && 'nofollow',
    item.openInNewWindow && 'noopener noreferrer',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    href,
    target: item.openInNewWindow ? '_blank' : undefined,
    rel: rel || undefined,
  };
};

/** A link annotation in Portable Text (`annotationLink`). */
export type AnnotationLink = {
  linkType?: 'reference' | 'url' | null;
  reference?: Parameters<typeof getHref>[0] | null;
  url?: string | null;
  openInNewWindow?: boolean | null;
};

/**
 * Resolves a link annotation to the props to spread onto `<Link>`. It links to
 * a page or link document (see `getLinkProps()`), or straight to a URL.
 * Returns `null` when no valid `href` can be resolved.
 */
export const getAnnotationLinkProps = (
  annotation: AnnotationLink,
): Pick<LinkProps, 'href' | 'target' | 'rel'> | null => {
  if (annotation.linkType !== 'url') {
    return annotation.reference ? getLinkProps(annotation.reference) : null;
  }

  if (!annotation.url || !isExternalUrl(annotation.url)) return null;

  return annotation.openInNewWindow
    ? { href: annotation.url, target: '_blank', rel: 'noopener noreferrer' }
    : { href: annotation.url };
};

/**
 * A little utility that helps with stronger typing around routable document
 * types.
 */
export const isRoutableDocumentType = (
  type: string,
): type is (typeof ROUTABLE_DOCUMENT_TYPES)[number] => {
  return ROUTABLE_DOCUMENT_TYPES.includes(
    type as (typeof ROUTABLE_DOCUMENT_TYPES)[number],
  );
};
