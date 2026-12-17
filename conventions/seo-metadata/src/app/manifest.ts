import { type MetadataRoute } from 'next';
import { getManifestSettings } from '@/lib/api/settings';

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const settings = await getManifestSettings();
  const name = settings?.siteName ?? undefined;

  return {
    name,
    short_name: name,
    start_url: '/',
    // Per project: brand and background colours from globals.css, as hex
    // values (the manifest takes no CSS variables).
    theme_color: '#000000',
    background_color: '#FFFFFF',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      // Full-bleed, so Android can crop it into any shape.
      {
        src: '/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
