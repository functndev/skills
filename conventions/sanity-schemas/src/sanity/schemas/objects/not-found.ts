import { defineField } from 'sanity';
import { LINK_REFERENCES } from '@/sanity/constants';
import { validateRequiredInAllLanguages } from '@/sanity/utils/validateRequiredInAllLanguages';

export const notFoundSchema = defineField({
  name: 'notFoundPage',
  title: '404 page',
  type: 'object',
  options: { aiAssist: { translateAction: true } },
  fields: [
    defineField({
      name: 'headline',
      title: 'Headline',
      type: 'internationalizedArrayString',
      options: { aiAssist: { translateAction: true } },
      validation: (Rule) =>
        Rule.custom(
          validateRequiredInAllLanguages(
            'Headline is required in every language.',
          ),
        ),
    }),
    defineField({
      name: 'subline',
      title: 'Subheading',
      description: 'Plain text, one to three sentences.',
      type: 'internationalizedArrayText',
      options: { aiAssist: { translateAction: true } },
      validation: (Rule) =>
        Rule.custom(
          validateRequiredInAllLanguages(
            'Subheading is required in every language.',
          ),
        ),
    }),
    defineField({
      name: 'button',
      title: 'Button',
      description:
        'The link of the button, e.g. the home page. Its title is the label.',
      type: 'reference',
      to: LINK_REFERENCES,
      options: { aiAssist: { exclude: true } },
      validation: (Rule) => Rule.required(),
    }),
  ],
});
