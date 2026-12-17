import { z } from 'zod';

/**
 * A setting that only production deployments on Vercel must have; previews
 * and local runs may leave it out (the code that needs it answers "not
 * configured" instead), and locally any non-empty value is fine (e.g. dev
 * placeholders). Production fails at deploy time if it's missing or doesn't
 * pass `strict`, so a placeholder can't be deployed. For settings of features
 * that only production runs, so other environments need no (dummy) values.
 */
export const requiredInProduction = (
  vercelEnv: string | undefined,
  strict: z.ZodType<string> = z.string().min(1),
) => (vercelEnv === 'production' ? strict : z.string().min(1).optional());
