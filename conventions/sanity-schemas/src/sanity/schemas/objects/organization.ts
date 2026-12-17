import { defineArrayMember, defineField } from 'sanity';
import { supportedLanguages } from '@/sanity/i18n';

export const organizationSchema = defineField({
  name: 'organizationSettings',
  title: 'Organization',
  type: 'object',
  description:
    'Describes the company in the schema.org Organization markup on the home page. Search engines use it for knowledge panels and brand information.',
  options: { aiAssist: { translateAction: true } },
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'The brand name, as people know it.',
      options: { aiAssist: { exclude: true } },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'legalName',
      title: 'Legal name',
      type: 'string',
      description: 'The registered name of the company, e.g. including "GmbH".',
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'internationalizedArrayText',
      description: 'A short description of what the company does.',
      options: { aiAssist: { translateAction: true } },
    }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
      description:
        'At least 112×112 px. Search engines show it next to the company in results, so use a version that works on a white background.',
      options: { aiAssist: { exclude: true } },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'sameAs',
      title: 'Social profiles',
      type: 'array',
      description:
        'Links to the official company profiles, such as LinkedIn, YouTube or Instagram.',
      of: [
        defineArrayMember({
          type: 'url',
          validation: (Rule) => Rule.uri({ scheme: ['https'] }),
        }),
      ],
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'address',
      title: 'Address',
      type: 'object',
      options: { aiAssist: { exclude: true } },
      fields: [
        defineField({
          name: 'streetAddress',
          title: 'Street and number',
          type: 'string',
          options: { aiAssist: { exclude: true } },
        }),
        defineField({
          name: 'postalCode',
          title: 'Postal code',
          type: 'string',
          options: { aiAssist: { exclude: true } },
        }),
        defineField({
          name: 'addressLocality',
          title: 'City',
          type: 'string',
          options: { aiAssist: { exclude: true } },
        }),
        defineField({
          name: 'addressRegion',
          title: 'State or region',
          type: 'string',
          options: { aiAssist: { exclude: true } },
        }),
        defineField({
          name: 'addressCountry',
          title: 'Country code',
          type: 'string',
          description: 'Two-letter ISO 3166-1 code, e.g. AT.',
          // Per project: the company's country.
          initialValue: 'AT',
          options: { aiAssist: { exclude: true } },
          validation: (Rule) =>
            Rule.regex(/^[A-Z]{2}$/, { name: 'country code' }).error(
              'Use a two-letter uppercase country code, e.g. AT.',
            ),
        }),
      ],
    }),
    defineField({
      name: 'contactPoints',
      title: 'Contact points',
      type: 'array',
      options: { aiAssist: { exclude: true } },
      of: [
        defineArrayMember({
          type: 'object',
          name: 'contactPoint',
          title: 'Contact point',
          fields: [
            defineField({
              name: 'contactType',
              title: 'Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Customer service', value: 'customer service' },
                  { title: 'Sales', value: 'sales' },
                  { title: 'Technical support', value: 'technical support' },
                ],
                aiAssist: { exclude: true },
              },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'email',
              title: 'Email',
              type: 'email',
              options: { aiAssist: { exclude: true } },
            }),
            defineField({
              name: 'telephone',
              title: 'Telephone',
              type: 'string',
              description: 'In international format, e.g. +43 1 234 5678.',
              options: { aiAssist: { exclude: true } },
              validation: (Rule) =>
                Rule.regex(/^\+[\d\s()/-]{5,}$/, {
                  name: 'international phone number',
                }).error('Start with the country code, e.g. +43 1 234 5678.'),
            }),
            defineField({
              name: 'availableLanguage',
              title: 'Languages',
              type: 'array',
              of: [defineArrayMember({ type: 'string' })],
              options: {
                list: supportedLanguages.map(({ id, title }) => ({
                  title,
                  value: id,
                })),
                aiAssist: { exclude: true },
              },
            }),
          ],
          preview: {
            select: { title: 'contactType', subtitle: 'email' },
          },
        }),
      ],
    }),
    defineField({
      name: 'vatID',
      title: 'VAT ID',
      type: 'string',
      description: 'e.g. ATU12345678.',
      options: { aiAssist: { exclude: true } },
    }),
    defineField({
      name: 'foundingDate',
      title: 'Founding date',
      type: 'date',
      options: { aiAssist: { exclude: true } },
    }),
  ],
});
