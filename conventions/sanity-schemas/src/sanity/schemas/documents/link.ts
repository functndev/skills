import { defineField, defineType } from 'sanity';
import { ROUTABLE_DOCUMENT_REFERENCES } from '@/sanity/constants';
import { validateRequiredInAllLanguages } from '@/sanity/utils/validateRequiredInAllLanguages';

export const linkSchema = defineType({
  name: 'link',
  title: 'Link',
  type: 'document',
  icon: () => '🔗',
  groups: [],
  fields: [
    defineField({
      name: 'internalName',
      title: 'Internal name',
      type: 'string',
      validation: (Rule) => Rule.required(),
      options: {
        aiAssist: { exclude: true },
      },
    }),
    defineField({
      name: 'title',
      title: 'Title',
      description:
        'The text on the button or menu item. Shown instead of the name of the page it links to.',
      type: 'internationalizedArrayString',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
      validation: (Rule) =>
        Rule.custom(
          validateRequiredInAllLanguages(
            'Title is required in every language.',
          ),
        ),
    }),
    defineField({
      name: 'type',
      title: 'Type',
      type: 'string',
      options: {
        list: [
          { title: 'Internal link', value: 'internal' },
          { title: 'External URL', value: 'external' },
        ],
        layout: 'radio',
        aiAssist: { exclude: true },
      },
      initialValue: 'internal',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'internalLink',
      title: 'Internal link',
      type: 'reference',
      to: ROUTABLE_DOCUMENT_REFERENCES,
      hidden: ({ parent }) => parent?.type !== 'internal',
      validation: (Rule) =>
        Rule.custom((value, { parent }) =>
          (parent as { type?: string } | undefined)?.type === 'internal' &&
          !value
            ? 'An internal link is required.'
            : true,
        ),
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'externalUrl',
      title: 'External URL',
      type: 'url',
      hidden: ({ parent }) => parent?.type !== 'external',
      validation: (Rule) => [
        Rule.uri({
          scheme: ['http', 'https', 'mailto', 'tel'],
        }),
        Rule.custom((value, { parent }) =>
          (parent as { type?: string } | undefined)?.type === 'external' &&
          !value
            ? 'An external URL is required.'
            : true,
        ),
      ],
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'openInNewWindow',
      title: 'Open in a new tab',
      type: 'boolean',
      initialValue: false,
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'noFollow',
      title: 'No follow',
      type: 'boolean',
      initialValue: false,
      options: { aiAssist: { exclude: true } },
    }),
  ],
  preview: {
    select: {
      title: 'internalName',
      type: 'type',
      externalUrl: 'externalUrl',
      page: 'internalLink.internalName',
    },
    prepare({ title, type, page, externalUrl }) {
      return {
        title,
        subtitle: type === 'external' ? externalUrl : page && `Page: ${page}`,
      };
    },
  },
});
