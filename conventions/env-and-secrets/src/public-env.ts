/**
 * Environment variables for client code. `@/env` validates them with Zod,
 * which would ship to the browser with it, so client code reads them here.
 * Server code keeps using `@/env`.
 *
 * @example
 * import { publicEnv } from '@/public-env';
 */

export const publicEnv = {
  // `@/env` has already checked that these are set: the server loads it on
  // every build.
  NEXT_PUBLIC_SANITY_PROJECT_ID: process.env
    .NEXT_PUBLIC_SANITY_PROJECT_ID as string,
  NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET as string,
};

export const isDevelopment = process.env.NODE_ENV === 'development';
