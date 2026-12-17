import { defineField } from 'sanity';
import { mediaAssetSource } from 'sanity-plugin-media';
import { validateRequiredInAllLanguages } from '@/sanity/utils/validateRequiredInAllLanguages';

export const mediaImageSchema = defineField({
  name: 'mediaImage',
  title: 'Image',
  type: 'document',
  icon: () => '🖼',
  fields: [
    defineField({
      name: 'internalName',
      title: 'Internal name',
      type: 'string',
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {
        hotspot: true,
        sources: [mediaAssetSource],
        aiAssist: { exclude: true },
      },
    }),
    defineField({
      name: 'altText',
      title: 'Alt text',
      description:
        'Describes the image for screen readers and other assistive technology (accessibility). It is not displayed visually. Describe what the image shows and its purpose.',
      type: 'internationalizedArrayString',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
      validation: (Rule) =>
        Rule.custom(
          validateRequiredInAllLanguages(
            'Alt text is required in every language.',
          ),
        ),
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      description:
        'Displayed visually next to the image in parts of the UI that support image captions. Not all layouts show it.',
      type: 'internationalizedArrayString',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
    }),
  ],
  preview: {
    select: {
      title: 'internalName',
      media: 'image',
    },
  },
});
