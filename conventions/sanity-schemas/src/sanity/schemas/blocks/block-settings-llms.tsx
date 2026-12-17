import { defineField } from 'sanity';

export const blockSettingsLlmsSchema = defineField({
  name: 'blockSettingsLlms',
  title: 'LLM text',
  type: 'array',
  of: [
    {
      styles: [
        { title: 'Normal', value: 'normal' },
        { title: 'Heading 2', value: 'h2' },
        { title: 'Heading 3', value: 'h3' },
        { title: 'Heading 4', value: 'h4' },
      ],
      lists: [
        { title: 'Bullet', value: 'bullet' },
        { title: 'Numbered', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Strong', value: 'strong' },
          { title: 'Italic', value: 'em' },
        ],
        annotations: [
          {
            name: 'annotationLink',
            type: 'annotationLink',
          },
        ],
      },
      type: 'block',
    },
  ],
});
