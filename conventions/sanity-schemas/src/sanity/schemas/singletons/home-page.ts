import {
  ALL_FIELDS_GROUP,
  defineArrayMember,
  defineField,
  defineType,
} from 'sanity';
import { PAGE_SECTION_REFERENCES } from '@/sanity/constants';
import { validateRequiredInAllLanguages } from '@/sanity/utils/validateRequiredInAllLanguages';

export const homePageSchema = defineType({
  name: 'homePage',
  title: 'Home Page',
  type: 'document',
  icon: () => '🏠',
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
        'The short name of the page, e.g. "Home", used in breadcrumbs, menus and links.',
      group: 'content',
      options: { aiAssist: { translateAction: true } },
      validation: (Rule) =>
        Rule.custom(
          validateRequiredInAllLanguages('Name is required in every language.'),
        ),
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
    select: {
      title: 'internalName',
      media: 'seo.image',
    },
  },
});
