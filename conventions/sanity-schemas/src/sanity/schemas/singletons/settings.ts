import { ALL_FIELDS_GROUP, defineField, defineType } from 'sanity';

export const settingsSchema = defineType({
  name: 'settings',
  title: 'Settings',
  type: 'document',
  icon: () => '⚙️',
  groups: [
    { name: 'menu', title: 'Main menu' },
    { name: 'footer', title: 'Footer' },
    { name: 'notFound', title: '404 page' },
    { name: 'seo', title: 'SEO' },
    { name: 'llms', title: 'LLMs' },
    { ...ALL_FIELDS_GROUP, hidden: true },
  ],
  fields: [
    defineField({
      name: 'mainMenu',
      title: 'Main menu',
      type: 'mainMenu',
      group: 'menu',
    }),
    defineField({
      name: 'footer',
      title: 'Footer',
      type: 'footer',
      group: 'footer',
    }),
    defineField({
      name: 'notFoundPage',
      title: '404 page',
      type: 'notFoundPage',
      description: 'Configure the 404 not found page content',
      group: 'notFound',
    }),
    defineField({
      name: 'website',
      title: 'Website',
      type: 'websiteSettings',
      group: 'seo',
    }),
    defineField({
      name: 'seoDefaults',
      title: 'SEO defaults',
      type: 'seoDefaults',
      group: 'seo',
    }),
    defineField({
      name: 'organization',
      title: 'Organization',
      type: 'organizationSettings',
      group: 'seo',
    }),
    defineField({
      name: 'llmsSettings',
      title: 'LLMs',
      type: 'llmsSettings',
      group: 'llms',
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Settings',
      };
    },
  },
});
