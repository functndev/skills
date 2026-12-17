import { defineField, defineType } from 'sanity';
import { LINK_REFERENCES } from '@/sanity/constants';
import { validateRequiredInAllLanguages } from '@/sanity/utils/validateRequiredInAllLanguages';

/** A minimal section, so a fresh project builds. Replace it with the project's sections. */
export const textSchema = defineType({
  name: 'sectionText',
  title: 'Text',
  type: 'document',
  icon: () => '🧩',
  fields: [
    defineField({
      name: 'internalName',
      title: 'Internal name',
      type: 'string',
      options: { aiAssist: { exclude: true } },
    }),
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
      name: 'description',
      title: 'Text',
      description: 'Optional. One short paragraph of plain text.',
      type: 'internationalizedArrayText',
      options: { aiAssist: { translateAction: true } },
    }),
    defineField({
      name: 'cta',
      title: 'Button',
      description:
        'Optional. A page or link. The label is the page’s name or the link’s title.',
      type: 'reference',
      to: LINK_REFERENCES,
      options: { aiAssist: { exclude: true } },
    }),
  ],
  preview: {
    select: { title: 'internalName' },
    prepare({ title }) {
      return { title: title || 'Text' };
    },
  },
});
