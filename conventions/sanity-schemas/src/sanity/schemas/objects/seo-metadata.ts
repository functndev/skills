import { defineField } from 'sanity';
import {
  getMaxSeoTitleLength,
  warnAboveLengthInAllLanguages,
} from '@/sanity/utils/warnAboveLengthInAllLanguages';

export const seoMetadataSchema = defineField({
  name: 'seoMetadata',
  title: 'SEO',
  type: 'object',
  options: {
    aiAssist: { translateAction: true },
  },
  fieldsets: [
    {
      name: 'socialSharing',
      title: 'Social sharing',
      description:
        'Optional. Only needed when the text on social media and in messengers should differ from the search title and description.',
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Search title',
      type: 'internationalizedArrayString',
      description:
        'Up to 60 characters, including the site name when Title postfix is on. If empty, uses the page’s name, or the site name on the home page.',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
      validation: (Rule) =>
        Rule.custom(
          warnAboveLengthInAllLanguages(
            getMaxSeoTitleLength,
            'Keep it to {max} so search results show the whole title, including the site name when Title postfix is on.',
          ),
        ).warning(),
    }),
    defineField({
      name: 'titlePostfix',
      title: 'Title postfix',
      description:
        'Adds " | " and the site name from Settings to the end of the title. Turn it off for a title that already includes the site name.',
      type: 'boolean',
      initialValue: true,
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'description',
      title: 'Search description',
      type: 'internationalizedArrayText',
      description:
        'Up to 160 characters. If empty, uses the default description from Settings → SEO',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
      validation: (Rule) =>
        Rule.custom(
          warnAboveLengthInAllLanguages(
            160,
            'Keep it to {max} so search results show all of it.',
          ),
        ).warning(),
    }),
    defineField({
      name: 'sharingTitle',
      title: 'Sharing title',
      type: 'internationalizedArrayString',
      fieldset: 'socialSharing',
      description:
        'A title for social media and messengers. If empty, uses the search title, or the page’s name.',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
    }),
    defineField({
      name: 'sharingDescription',
      title: 'Sharing description',
      type: 'internationalizedArrayText',
      fieldset: 'socialSharing',
      description:
        'A description for social media and messengers. If empty, uses the search description above, or the default description from Settings → SEO',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
    }),
    defineField({
      name: 'image',
      title: 'Sharing image',
      type: 'image',
      description:
        'At least 1200 × 630 px. It is cropped to that ratio around the hotspot. If empty, uses the default sharing image from Settings → SEO',
      options: { hotspot: true, aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'index',
      title: 'Index this page',
      description: 'Disable to prevent search engines from indexing this page',
      type: 'boolean',
      initialValue: true,
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'follow',
      title: 'Follow links on this page',
      description:
        'Disable to prevent search engines from following links on this page',
      type: 'boolean',
      initialValue: true,
      options: { aiAssist: { exclude: true } },
    }),
  ],
});
