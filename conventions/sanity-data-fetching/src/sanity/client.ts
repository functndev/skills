import { createClient } from 'next-sanity';
import { env } from '@/env';
import { STUDIO_BASE_PATH } from './constants';

export const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION,
  useCdn: true,
  perspective: 'published',
  stega: {
    studioUrl: STUDIO_BASE_PATH,
    filter: (props) => {
      if (props.sourcePath.at(-1) === 'title') {
        return true;
      }

      // Disable stega for slugs to not break client side navigation
      if (props.sourcePath.at(0) === 'slug') {
        return false;
      }

      return props.filterDefault(props);
    },
  },
});
