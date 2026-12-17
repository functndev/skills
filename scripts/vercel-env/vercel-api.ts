/** The Vercel side of the tool: one function that makes API calls. */
import { parseJson } from './decode';

const API = 'https://api.vercel.com';

export type Method = 'GET' | 'POST' | 'DELETE';

/** One API call, answered as parsed JSON. Throws with the API's own message. */
export type Request = (
  method: Method,
  path: string,
  body?: unknown,
) => Promise<unknown>;

/** `teamId` always goes in the path, so the CLI's current scope doesn't matter. */
const withScope = (
  teamId: string | undefined,
  method: Method,
  path: string,
) => {
  const url = new URL(path, API);
  if (teamId) {
    url.searchParams.set('teamId', teamId);
  }
  if (method === 'POST') {
    url.searchParams.set('upsert', 'true');
  }
  return url;
};

/** Through the Vercel CLI; the body goes over stdin, never into argv. */
const viaCli =
  (teamId: string | undefined): Request =>
  async (method, path, body) => {
    const url = withScope(teamId, method, path);
    const proc = Bun.spawn(
      [
        'vercel',
        'api',
        `${url.pathname}${url.search}`,
        '-X',
        method,
        '--raw',
        ...(body === undefined ? [] : ['--input', '-']),
      ],
      { stdin: 'pipe', stdout: 'pipe', stderr: 'pipe' },
    );
    if (body !== undefined) {
      proc.stdin.write(JSON.stringify(body));
    }
    proc.stdin.end();
    const [out, err] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
    ]);
    if ((await proc.exited) !== 0) {
      throw new Error(
        `vercel api failed for ${path} (installed and logged in? \`vercel login\`):\n${(err || out).trim()}`,
      );
    }
    return parseJson(out);
  };

/** Directly, with an access token. */
const viaToken =
  (teamId: string | undefined, token: string): Request =>
  async (method, path, body) => {
    const response = await fetch(withScope(teamId, method, path), {
      method,
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      // The body of an error carries a message, never our values.
      throw new Error(
        `Vercel API ${response.status} for ${path}: ${await response.text()}`,
      );
    }
    return parseJson(await response.text());
  };

/** The Vercel CLI, or a direct call if an access token is given. */
export const makeRequest = (
  teamId: string | undefined,
  token?: string,
): Request => (token ? viaToken(teamId, token) : viaCli(teamId));
