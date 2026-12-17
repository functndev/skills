import {
  DefaultLinkRenderer,
  type PortableTextMarkRenderer,
  portableTextToMarkdown,
} from '@portabletext/markdown';
import type { Locale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { getLlmsTxtSettings } from '@/lib/api/settings';
import { getSitemapData } from '@/lib/api/sitemap';
import { SITE_ORIGIN } from '@/lib/constants';
import {
  type AnnotationLink,
  getAnnotationLinkProps,
  getHomePageHref,
  getLinkHref,
  getPageHref,
  getRoutableDocumentHref,
  routing,
} from '@/lib/i18n/routing';
import { getAbsoluteUrl } from '@/lib/seo/get-absolute-url';

/**
 * The URL of a locale's llms.txt. The default locale's file is at the site
 * root, the only place tools look for it, and links to the others.
 */
export function getLlmsTxtUrl(locale: Locale): string {
  return new URL(
    locale === routing.defaultLocale ? 'llms.txt' : `${locale}/llms.txt`,
    SITE_ORIGIN,
  ).toString();
}

/** The absolute URL of a link annotation's target, or `null` without one. */
function getAnnotationLinkUrl(
  annotation: AnnotationLink | undefined,
  locale: Locale,
): string | null {
  if (annotation?.linkType === 'url') {
    const href = getAnnotationLinkProps(annotation)?.href;
    return typeof href === 'string' ? href : null;
  }

  const reference = annotation?.reference;
  if (!reference) return null;
  if (reference._type === 'link' && reference.type === 'external') {
    const href = getLinkHref(reference);
    return typeof href === 'string' ? href : null;
  }

  const href =
    reference._type === 'link'
      ? reference.internalLink &&
        getRoutableDocumentHref(reference.internalLink)
      : getRoutableDocumentHref(reference);

  return href ? getAbsoluteUrl(href, locale) : null;
}

/**
 * The llms.txt file (https://llmstxt.org/) of a locale: the site name, the
 * texts from Settings → LLMs, the locale's indexed pages with their SEO
 * descriptions, and links to the files of the other locales.
 */
export async function getLlmsTxt(locale: Locale): Promise<string> {
  const [settings, { homePage, pages }, t] = await Promise.all([
    getLlmsTxtSettings(locale),
    getSitemapData(locale),
    getTranslations({ locale, namespace: 'llms' }),
  ]);

  const aboutCompany = settings?.llmsSettings?.aboutCompany;
  const aiPolicy = settings?.llmsSettings?.llmAIPolicy;

  // Links to pages, link documents and URLs become absolute Markdown links. A link
  // without a target keeps its text.
  const annotationLink: PortableTextMarkRenderer<
    AnnotationLink & { _type: 'annotationLink' }
  > = (options) => {
    const href = getAnnotationLinkUrl(options.value, locale);

    return href
      ? DefaultLinkRenderer({
          ...options,
          value: { _type: 'link', href, title: undefined },
        })
      : options.children;
  };
  const toMarkdown = (blocks: NonNullable<typeof aboutCompany>) =>
    portableTextToMarkdown(blocks, { marks: { annotationLink } });

  const entries = [
    homePage?.seo?.index !== false && {
      title: homePage?.title ?? settings?.siteName,
      description: homePage?.description,
      href: getHomePageHref(),
    },
    ...pages.map(
      (page) =>
        page.seo?.index !== false && {
          title: page.title,
          description: page.description,
          href: getPageHref(page),
        },
    ),
  ];

  const pageLines = entries
    .flatMap((entry) =>
      entry && entry.title && entry.href
        ? [
            {
              url: getAbsoluteUrl(entry.href, locale),
              title: entry.title,
              description: entry.description?.replace(/\s+/g, ' ').trim(),
            },
          ]
        : [],
    )
    // Sorting by URL lists each page after its parent.
    .sort((a, b) => a.url.localeCompare(b.url))
    .map(({ url, title, description }) =>
      description
        ? `- [${title}](${url}): ${description}`
        : `- [${title}](${url})`,
    );

  // Each language is named in its own language, e.g. "English" in German.
  const languageLines = routing.locales
    .filter((other) => other !== locale)
    .map(
      (other) =>
        `- [${new Intl.DisplayNames([other], { type: 'language' }).of(other)}](${getLlmsTxtUrl(other)})`,
    );

  const sections = [
    settings?.siteName && `# ${settings.siteName}`,
    aboutCompany && toMarkdown(aboutCompany),
    aiPolicy && toMarkdown(aiPolicy),
    pageLines.length > 0 && [`## ${t('pages')}`, '', ...pageLines].join('\n'),
    languageLines.length > 0 &&
      [`## ${t('otherLanguages')}`, '', ...languageLines].join('\n'),
  ];

  return `${sections.filter(Boolean).join('\n\n')}\n`;
}
