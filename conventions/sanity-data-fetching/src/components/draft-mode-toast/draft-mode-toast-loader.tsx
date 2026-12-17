'use client';

import dynamic from 'next/dynamic';

/**
 * `DraftModeToast`, loaded only when it renders: `next-sanity/hooks` brings
 * all of Visual Editing with it, which would otherwise ship to every visitor.
 */
export const DraftModeToastLoader = dynamic(
  () => import('./draft-mode-toast').then((mod) => mod.DraftModeToast),
  { ssr: false },
);
