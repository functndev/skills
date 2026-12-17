// Per project: describe the site, its owner and its audience in two or three
// sentences (`SITE_CONTEXT`), and how translations should sound
// (`TRANSLATION_STYLEGUIDE`), e.g. the regional audience and formal or informal
// address per language. Every AI Assist instruction starts with the context.
export const SITE_CONTEXT =
  'The website is the site of <company>, which <what it does>. It speaks to <audience> who want to <goal>.';

export const TRANSLATION_STYLEGUIDE = `${SITE_CONTEXT} Translate for this website and its audience. Keep the tone professional, engaging and concise. Never translate brand or product names. Keep the length close to the source, since headlines and button labels have limited space.`;
