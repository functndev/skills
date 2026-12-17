import { defineArrayMember, defineField } from 'sanity';
import { LINK_REFERENCES } from '@/sanity/constants';

export const mainMenuSchema = defineField({
  name: 'mainMenu',
  title: 'Main menu',
  type: 'object',
  fields: [
    defineField({
      name: 'menuItems',
      title: 'Items',
      description:
        'Pages, links or submenus in the header, in order. A page’s or link’s label is its name or title.',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'reference',
          to: LINK_REFERENCES,
        }),
        defineArrayMember({ type: 'mainMenuSubmenu' }),
      ],
      options: { aiAssist: { translateAction: true } },
    }),
    defineField({
      name: 'cta',
      title: 'Button',
      description:
        'Optional. The highlighted button next to the header links. A page or link. The label is the page’s name or the link’s title.',
      type: 'reference',
      to: LINK_REFERENCES,
      options: { aiAssist: { exclude: true } },
    }),
  ],
});
