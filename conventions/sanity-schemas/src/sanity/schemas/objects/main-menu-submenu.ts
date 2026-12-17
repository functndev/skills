import { defineArrayMember, defineField, defineType } from 'sanity';
import { LINK_REFERENCES } from '@/sanity/constants';
import { validateRequiredInAllLanguages } from '@/sanity/utils/validateRequiredInAllLanguages';

export const mainMenuSubmenuSchema = defineType({
  name: 'mainMenuSubmenu',
  title: 'Submenu',
  type: 'object',
  options: { aiAssist: { translateAction: true } },
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      description: 'The item’s label in the header and in the mobile menu.',
      type: 'internationalizedArrayString',
      options: { aiAssist: { translateAction: true } },
      validation: (Rule) =>
        Rule.custom(
          validateRequiredInAllLanguages(
            'Title is required in every language.',
          ),
        ),
    }),
    defineField({
      name: 'links',
      title: 'Links',
      description:
        'Pages or links in the submenu, in order. The label is the page’s name or the link’s title.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: LINK_REFERENCES,
        }),
      ],
      options: { aiAssist: { exclude: true } },
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  preview: {
    select: { title: 'title.0.value', links: 'links' },
    prepare({ title, links }) {
      const count = Array.isArray(links) ? links.length : 0;

      return {
        title: title || 'Submenu without title',
        subtitle: `Submenu · ${count} ${count === 1 ? 'link' : 'links'}`,
      };
    },
  },
});
