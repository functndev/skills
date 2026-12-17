'use client';

import { createNavigation } from 'next-intl/navigation';
import { type ComponentProps, createContext, use } from 'react';
import { routing } from './routing';

const { Link: BaseLink } = createNavigation(routing);

const DraftModeContext = createContext(false);

/** Set in the `[locale]` layout from `draftMode()`. */
export const DraftModeLinkProvider = DraftModeContext.Provider;

/**
 * next-intl's `Link`, without prefetching in Draft Mode: there, prefetches
 * aren't cached and every visible link would query the Sanity API.
 */
export function DraftAwareLink({
  prefetch,
  ...props
}: ComponentProps<typeof BaseLink>) {
  const isDraftMode = use(DraftModeContext);

  return <BaseLink {...props} prefetch={isDraftMode ? false : prefetch} />;
}
