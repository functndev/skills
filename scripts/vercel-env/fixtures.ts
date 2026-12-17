import type { RemoteVar } from './plan';

/** A Vercel entry as the tests need it; the id says what it is. */
export const remote = (
  key: string,
  target: string[],
  extra: Partial<RemoteVar> = {},
): RemoteVar => ({
  id: `${key}-${target.join('+')}`,
  key,
  type: 'sensitive',
  target,
  ...extra,
});
