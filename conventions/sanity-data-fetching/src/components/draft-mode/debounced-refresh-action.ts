'use client';

// Studio saves a little over once a second while someone types, so this holds
// refreshes back during typing and refreshes at the next pause.
const REFRESH_DEBOUNCE_MS = 1500;

let timeout: ReturnType<typeof setTimeout> | undefined;
let resolvePending: ((result: void | 'refresh') => void) | undefined;

/**
 * `<SanityLive action>` that refreshes once after a pause in Live Content API
 * events rather than on every event, since each refresh re-runs every query on
 * the page against the uncached, billed API. Events superseded by a newer one
 * resolve without refreshing. A client module, so it runs in the browser
 * rather than as a server action.
 */
export function debouncedRefreshAction(): Promise<void | 'refresh'> {
  resolvePending?.();
  clearTimeout(timeout);

  return new Promise((resolve) => {
    resolvePending = resolve;
    timeout = setTimeout(() => {
      resolvePending = undefined;
      resolve('refresh');
    }, REFRESH_DEBOUNCE_MS);
  });
}
