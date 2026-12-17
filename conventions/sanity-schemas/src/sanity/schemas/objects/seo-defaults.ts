import { defineField } from 'sanity';
import { warnAboveLengthInAllLanguages } from '@/sanity/utils/warnAboveLengthInAllLanguages';

export const seoDefaultsSchema = defineField({
  name: 'seoDefaults',
  title: 'SEO defaults',
  type: 'object',
  description:
    'Used for pages whose own SEO settings leave the description or sharing image empty.',
  options: { aiAssist: { translateAction: true } },
  fields: [
    defineField({
      name: 'description',
      title: 'Default search description',
      type: 'internationalizedArrayText',
      description: 'Up to 160 characters',
      options: { aiAssist: { translateAction: true } },
      validation: (Rule) =>
        Rule.custom(
          warnAboveLengthInAllLanguages(
            160,
            'Keep it to {max} so search results show all of it.',
          ),
        ).warning(),
    }),
    defineField({
      name: 'image',
      title: 'Default sharing image',
      type: 'image',
      description:
        'Shown when a page is shared on social media or in messengers. At least 1200 × 630 px. It is cropped to that ratio around the hotspot.',
      options: { hotspot: true, aiAssist: { exclude: true } },
    }),
  ],
});
