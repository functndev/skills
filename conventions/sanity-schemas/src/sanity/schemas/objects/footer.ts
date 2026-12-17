import { defineArrayMember, defineField, defineType } from 'sanity';

/** A skeleton: add the fields the project's footer design needs. */
export const footerSchema = defineType({
  name: 'footer',
  title: 'Footer',
  type: 'object',
  options: { aiAssist: { translateAction: true } },
  fields: [
    defineField({
      name: 'columns',
      title: 'Link columns',
      type: 'array',
      of: [defineArrayMember({ type: 'footerColumn' })],
      options: { aiAssist: { translateAction: true } },
    }),
    defineField({
      name: 'copyrightHolder',
      title: 'Copyright holder',
      description: 'The current year is added automatically.',
      type: 'string',
      options: { aiAssist: { exclude: true } },
    }),
  ],
});
