/**
 * Annotations are ways of marking up text in the block content editor.
 *
 * Read more: https://www.sanity.io/docs/customization#f924645007e1
 */
import { LinkIcon } from '@sanity/icons/Link';
import { defineField } from 'sanity';
import { LINK_REFERENCES } from '../../constants';

type AnnotationLinkParent = { linkType?: string } | undefined;

/** Annotations without a `linkType` link to a document. */
const isUrlLink = (parent: unknown) =>
  (parent as AnnotationLinkParent)?.linkType === 'url';

export const annotationLinkSchema = defineField({
  title: 'Link',
  name: 'annotationLink',
  type: 'object',
  icon: LinkIcon,
  components: {
    annotation: (props) => (
      <span>
        <LinkIcon
          style={{
            marginLeft: '0.05em',
            marginRight: '0.1em',
            width: '0.75em',
          }}
        />
        {props.renderDefault(props)}
      </span>
    ),
  },
  fields: [
    defineField({
      name: 'linkType',
      title: 'Link to',
      type: 'string',
      options: {
        list: [
          { title: 'Page or Link', value: 'reference' },
          { title: 'External URL', value: 'url' },
        ],
        layout: 'radio',
        direction: 'horizontal',
        aiAssist: { exclude: true },
      },
      initialValue: 'reference',
    }),
    defineField({
      name: 'reference',
      title: 'Page or Link',
      type: 'reference',
      weak: true,
      to: LINK_REFERENCES,
      hidden: ({ parent }) => isUrlLink(parent),
      validation: (Rule) =>
        Rule.custom((value, { parent }) =>
          !isUrlLink(parent) && !value ? 'Pick a page or link.' : true,
        ),
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'url',
      title: 'External URL',
      description: 'A full URL (https://…), or a mailto: or tel: link.',
      type: 'url',
      hidden: ({ parent }) => !isUrlLink(parent),
      validation: (Rule) => [
        Rule.uri({ scheme: ['http', 'https', 'mailto', 'tel'] }),
        Rule.custom((value, { parent }) =>
          isUrlLink(parent) && !value ? 'Enter a URL.' : true,
        ),
      ],
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'openInNewWindow',
      title: 'Open in a new tab',
      type: 'boolean',
      initialValue: false,
      hidden: ({ parent }) => !isUrlLink(parent),
      options: { aiAssist: { exclude: true } },
    }),
  ],
});
