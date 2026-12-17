import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

/**
 * This is the only file where it's okay to use process.env. Server code uses
 * the `env` declared here; client code uses `publicEnv` from `@/public-env`.
 *
 * @example
 * import { env } from '@/env';
 */

export const env = createEnv({
  /*
   * Serverside Environment variables, not available on the client.
   * Will throw if you access these variables on the client.
   */
  server: {
    // Read token for draft content, Live and Visual Editing.
    SANITY_API_TOKEN: z.string().min(1),
    // Shared secret for the Sanity publish webhook at `/api/revalidate/`
    SANITY_REVALIDATE_SECRET: z.string().min(1),
    NODE_ENV: z
      .enum(['development', 'production', 'test'])
      .default('development'),
    // Set by Vercel on every deployment; unset locally.
    VERCEL_ENV: z.enum(['production', 'preview', 'development']).optional(),
    // Settings of features that only production runs:
    // EXAMPLE_CRON_SECRET: requiredInProduction(process.env.VERCEL_ENV),
  },
  /*
   * Environment variables available on the client (and server).
   *
   * 💡 You'll get type errors if these are not prefixed with NEXT_PUBLIC_.
   */
  client: {
    NEXT_PUBLIC_SANITY_PROJECT_ID: z.string().min(1),
    NEXT_PUBLIC_SANITY_DATASET: z.string().min(1),
    NEXT_PUBLIC_SANITY_API_VERSION: z.string().min(1),
  },
  /*
   * This is where you assign values to the client side env variables.
   *
   * 💡 Server-only variables are automatically assigned from the .env file.
   */
  experimental__runtimeEnv: {
    NEXT_PUBLIC_SANITY_PROJECT_ID: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    NEXT_PUBLIC_SANITY_DATASET: process.env.NEXT_PUBLIC_SANITY_DATASET,
    NEXT_PUBLIC_SANITY_API_VERSION: process.env.NEXT_PUBLIC_SANITY_API_VERSION,
  },
});
