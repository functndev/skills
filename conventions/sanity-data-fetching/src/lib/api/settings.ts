import { SANITY_CACHE_TAG } from '@/lib/constants';
import { sanityFetch } from '@/sanity/live';
import { llmsTxtSettingsQuery } from '@/sanity/queries/llms';
import { manifestSettingsQuery } from '@/sanity/queries/manifest';
import { settingsQuery } from '@/sanity/queries/settings';

const tags = [SANITY_CACHE_TAG, 'settings'];

export async function getSettings(locale: string) {
  const { data } = await sanityFetch({
    query: settingsQuery,
    params: { locale },
    tags,
  });

  return data;
}

export async function getLlmsTxtSettings(locale: string) {
  const { data } = await sanityFetch({
    query: llmsTxtSettingsQuery,
    params: { locale },
    perspective: 'published',
    stega: false,
    tags,
  });

  return data;
}

export async function getManifestSettings() {
  const { data } = await sanityFetch({
    query: manifestSettingsQuery,
    perspective: 'published',
    stega: false,
    tags,
  });

  return data;
}
