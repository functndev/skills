import {
  ALL_FIELDS_GROUP,
  defineArrayMember,
  defineField,
  defineType,
} from 'sanity';
import { PAGE_SECTION_REFERENCES } from '@/sanity/constants';
import { supportedLanguages } from '@/sanity/i18n';
import { validatePageParent } from '@/sanity/utils/validate-page-parent';
import { validateInternationalizedSlug } from '@/sanity/utils/validateInternationalizedSlug';
import { validateRequiredInAllLanguages } from '@/sanity/utils/validateRequiredInAllLanguages';

type SlugEntry = {
  _key?: string;
  language?: string;
  value?: { current?: string };
};

/** The slug in the default language, the one the Studio shows first. */
const getDefaultSlug = (entries?: SlugEntry[]) =>
  entries?.find(
    (entry) => (entry.language ?? entry._key) === supportedLanguages[0].id,
  )?.value?.current;

export const pageSchema = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: () => '📜',
  groups: [
    { name: 'content', title: 'Content' },
    { name: 'seo', title: 'SEO' },
    { ...ALL_FIELDS_GROUP, hidden: true },
  ],
  fields: [
    defineField({
      name: 'internalName',
      title: 'Internal name',
      type: 'string',
      group: 'content',
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'title',
      title: 'Name',
      type: 'internationalizedArrayString',
      description:
        'The short name of the page, used in menus, breadcrumbs, links and the URL.',
      group: 'content',
      options: { aiAssist: { translateAction: true } },
      validation: (Rule) =>
        Rule.custom(
          validateRequiredInAllLanguages('Name is required in every language.'),
        ),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'internationalizedArraySlug',
      description:
        'The last part of the URL, generated from the name in the same language. It only has to be unique among the pages with the same parent page.',
      validation: (Rule) => Rule.custom(validateInternationalizedSlug),
      group: 'content',
    }),
    defineField({
      name: 'parent',
      title: 'Parent page',
      type: 'reference',
      to: [{ type: 'page' }],
      description:
        'Nests the page below another page, so its URL becomes /parent/page/. Pages can be nested up to 3 levels deep.',
      group: 'content',
      options: {
        aiAssist: { exclude: true },
        // A page can't become a parent when it would end up below itself, or
        // when it already sits on the deepest level.
        filter: ({ document }) => ({
          filter: `_id != $id && $id != parent._ref && $id != parent->parent._ref && !defined(parent->parent)`,
          params: { id: document._id.replace(/^drafts\./, '') },
        }),
      },
      validation: (Rule) => Rule.custom(validatePageParent),
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: PAGE_SECTION_REFERENCES,
        }),
      ],
      group: 'content',
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'seoMetadata',
      group: 'seo',
    }),
  ],
  preview: {
    // Pages nest up to `MAX_PAGE_DEPTH` (3) levels: the page, its parent and
    // its grandparent.
    select: {
      title: 'internalName',
      media: 'seo.image',
      slug: 'slug',
      parent: 'parent._id',
      parentSlug: 'parent.slug',
      grandparent: 'parent.parent._id',
      grandparentSlug: 'parent.parent.slug',
    },
    // The URL path in the default language, e.g. `/services/consulting`. A
    // segment without a slug shows as `…`, as the page then has no URL.
    prepare({
      title,
      media,
      slug,
      parent,
      parentSlug,
      grandparent,
      grandparentSlug,
    }) {
      const segments = [
        ...(grandparent ? [getDefaultSlug(grandparentSlug)] : []),
        ...(parent ? [getDefaultSlug(parentSlug)] : []),
        getDefaultSlug(slug),
      ];

      return {
        title,
        subtitle: `/${segments.map((segment) => segment ?? '…').join('/')}`,
        media,
      };
    },
  },
});
