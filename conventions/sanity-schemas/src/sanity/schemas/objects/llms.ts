import { defineField } from 'sanity';

export const llmsSchema = defineField({
  name: 'llmsSettings',
  title: 'LLMs',
  type: 'object',
  options: { aiAssist: { translateAction: true } },
  fields: [
    defineField({
      name: 'llmAboutCompany',
      title: 'About the company (LLM)',
      type: 'internationalizedArrayBlockSettingsLlms',
      description:
        'A short description of the company used in the llms.txt file for AI systems.',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
    }),
    defineField({
      name: 'llmAIPolicy',
      title: 'LLM usage policy',
      type: 'internationalizedArrayBlockSettingsLlms',
      description:
        'The AI usage policy used in the llms.txt file for AI systems.',
      options: {
        aiAssist: {
          translateAction: true,
        },
      },
    }),
  ],
});
