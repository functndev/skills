/** What we read from Vercel's API, and nothing more. */
import { array, decode, nullish, object, oneOf, string } from './decode';
import type { RemoteVar } from './plan';

const remoteVar = object({
  id: string,
  key: string,
  type: string,
  target: nullish(oneOf('a string or an array', string, array(string))),
  gitBranch: nullish(string),
});

const envsResponse = object({ envs: array(remoteVar) });

const writeResponse = object({
  failed: nullish(array(object({ error: object({ message: string }) }))),
});

/** `GET /v10/projects/{id}/env`. */
export const decodeEnvs = (json: unknown): RemoteVar[] =>
  decode(envsResponse, json, 'response of the Vercel API').envs;

/** The messages of what a `POST …/env` couldn't write. */
export const decodeWriteFailures = (json: unknown): string[] =>
  (decode(writeResponse, json, 'response of the Vercel API').failed ?? []).map(
    ({ error }) => error.message,
  );
