import { defineQuery } from 'next-sanity';
import { blockMarksPartial } from '../partials/block-marks';

export const llmsTxtSettingsQuery = defineQuery(`
  *[_id == "settings"][0]{
    "siteName": website.siteName,
    llmsSettings{
      "aboutCompany": llmAboutCompany[language == $locale][0].value[] {
        ${blockMarksPartial}
      },
      "llmAIPolicy": llmAIPolicy[language == $locale][0].value[] {
        ${blockMarksPartial}
      },
    }
  }
`);
