import { defineArrayMember, defineField } from 'sanity';

export const websiteSchema = defineField({
  name: 'websiteSettings',
  title: 'Website',
  type: 'object',
  description:
    'Describes the website in the schema.org WebSite markup on the home page. Search engines use it to decide which name to show for the site in results.',
  options: { aiAssist: { exclude: true } },
  fields: [
    defineField({
      name: 'siteName',
      title: 'Site name',
      type: 'string',
      description:
        'The name search engines show for the site, e.g. "Acme". It is also added to the end of the page titles, is the title of the home page when it has no search title, and is the app name when the site is added to a phone\'s home screen.',
      options: { aiAssist: { exclude: true } },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'alternateName',
      title: 'Alternative names',
      type: 'array',
      description:
        'Other names or abbreviations people use for the site. Optional.',
      of: [defineArrayMember({ type: 'string' })],
      options: { aiAssist: { exclude: true } },
    }),
  ],
});
