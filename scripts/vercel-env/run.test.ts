import { describe, expect, test } from 'bun:test';
import type { Config } from './config';
import type { RemoteVar } from './plan';
import { type Deps, main } from './run';
import type { EnvVars } from './template';

const config: Config = {
  project: 'shop',
  projectName: 'shop',
  teamId: 'team_x',
  baseTemplate: 'vercel.tpl',
  layerTemplate: (target) => `vercel.${target}.tpl`,
};

type Call = { method: string; path: string; body?: unknown };

/** Fake outside world; `answer` is what the user types, `failOn` the call number that fails. */
const world = ({
  remote = [] as RemoteVar[],
  answer = 'y' as string | null,
  failOn = 0,
} = {}) => {
  const calls: Call[] = [];
  const logs: string[] = [];
  const errors: string[] = [];
  const files = new Map<string, string>();
  const deps: Deps = {
    config,
    resolve: async (target) => ({
      templates: ['vercel.tpl'],
      vars: (target === 'production'
        ? { A: 'a-prod', B: 'b' }
        : { A: 'a-preview' }) as EnvVars,
    }),
    request: async (method, path, body) => {
      calls.push({ method, path, body });
      if (failOn > 0 && calls.length === failOn) {
        throw new Error('Vercel API 500');
      }
      return method === 'GET' ? { envs: remote } : {};
    },
    ask: () => answer,
    writeSecretFile: (file, text) => void files.set(file, text),
    color: false,
    header: () => 'HEADER',
    help: () => 'HELP',
    log: (line) => void logs.push(line),
    error: (line) => void errors.push(line),
  };
  return { deps, calls, logs, errors, files };
};

const shared = (key: string, id = key): RemoteVar => ({
  id,
  key,
  type: 'sensitive',
  target: ['production', 'preview'],
});

describe('main: help and usage', () => {
  test('no arguments show the header and the help and exit 0', async () => {
    const { deps, logs } = world();
    expect(await main([], deps)).toBe(0);
    expect(logs).toEqual(['HEADER\n\nHELP']);
  });

  test('wrong usage prints the message and the help and exits 2', async () => {
    const { deps, errors, calls } = world();
    expect(await main(['push'], deps)).toBe(2);
    expect(errors[0].startsWith('HEADER')).toBe(true);
    expect(errors[0]).toContain('which target');
    expect(errors[0]).toContain('HELP');
    expect(calls).toEqual([]);
  });
});

describe('main: header', () => {
  test.each([
    { argv: ['all'] },
    { argv: ['preview', 'push'] },
    { argv: ['all', 'pull'] },
  ])('every run starts with the header: $argv', async ({ argv }) => {
    const { deps, logs } = world({ answer: 'n' });
    await main(argv, deps);
    expect(logs[0]).toBe('HEADER');
  });

  test('it is built for the targets of the run', async () => {
    const { deps } = world();
    const seen: string[][] = [];
    deps.header = (targets) => (seen.push([...targets]), 'HEADER');
    await main(['preview'], deps);
    await main([], deps);
    expect(seen).toEqual([['preview'], ['production', 'preview']]);
  });
});

describe('main: dry run', () => {
  test('reports, only reads from Vercel, and exits 0 even with skipped entries', async () => {
    const outside: RemoteVar = {
      id: 'x',
      key: 'A',
      type: 'sensitive',
      target: ['production', 'preview', 'development'],
    };
    const { deps, calls, logs } = world({ remote: [outside] });
    expect(await main(['all'], deps)).toBe(0);
    expect(calls.map(({ method }) => method)).toEqual(['GET']);
    expect(logs.join('\n')).toContain(
      '[production, preview, development]  1 skipped',
    );
    expect(logs.at(-1)).toContain('Dry run');
  });
});

describe('main: unexpected responses', () => {
  test('a response that is not what we expect stops before any change', async () => {
    const { deps, calls, errors } = world();
    deps.request = async (method, path, body) => {
      calls.push({ method, path, body });
      return { envs: 'nope' };
    };
    expect(await main(['all', 'push'], deps)).toBe(1);
    expect(errors[0]).toContain('response.envs: expected an array, got string');
    expect(calls).toHaveLength(1);
  });
});

describe('main: pull', () => {
  test('writes a file per target from 1Password and never calls Vercel', async () => {
    const { deps, calls, files } = world();
    expect(await main(['all', 'pull'], deps)).toBe(0);
    expect(calls).toEqual([]);
    expect([...files.keys()]).toEqual([
      '.env.vercel.production',
      '.env.vercel.preview',
    ]);
    expect(files.get('.env.vercel.production')).toContain('A=a-prod');
  });
});

describe('main: push', () => {
  test('anything but yes aborts before changing anything', async () => {
    const { deps, calls, errors } = world({ answer: 'n' });
    expect(await main(['all', 'push'], deps)).toBe(1);
    expect(errors).toEqual(['Aborted, nothing changed.']);
    expect(calls.map(({ method }) => method)).toEqual(['GET']);
  });

  test('no one to ask counts as no', async () => {
    const { deps, calls } = world({ answer: null });
    expect(await main(['all', 'push'], deps)).toBe(1);
    expect(calls).toHaveLength(1);
  });

  test('deletes first, then writes one request per target', async () => {
    const { deps, calls } = world({ remote: [shared('A'), shared('Z')] });
    expect(await main(['all', 'push'], deps)).toBe(0);
    expect(calls.map(({ method, path }) => `${method} ${path}`)).toEqual([
      'GET /v10/projects/shop/env',
      'DELETE /v9/projects/shop/env/A',
      'DELETE /v9/projects/shop/env/Z',
      'POST /v10/projects/shop/env',
      'POST /v10/projects/shop/env',
    ]);
    const bodies = calls.filter(({ method }) => method === 'POST');
    expect(bodies[0].body).toEqual([
      { key: 'A', value: 'a-prod', type: 'sensitive', target: ['production'] },
      { key: 'B', value: 'b', type: 'sensitive', target: ['production'] },
    ]);
  });

  test('says how far it got when a request fails, and exits 1', async () => {
    const { deps, errors } = world({
      remote: [shared('A'), shared('Z')],
      failOn: 3, // GET, first DELETE, second DELETE fails
    });
    expect(await main(['all', 'push'], deps)).toBe(1);
    expect(errors[0]).toContain('Vercel API 500');
    expect(errors[0]).toContain('deleted 1 of 2');
    expect(errors[0]).toContain('Repeating the same command');
  });

  test('a failed first request changes nothing', async () => {
    const { deps, errors } = world({ failOn: 1 });
    expect(await main(['all', 'push'], deps)).toBe(1);
    expect(errors).toEqual(['Vercel API 500']);
  });

  test('a push that had to skip entries exits 1 after writing the rest', async () => {
    const outside: RemoteVar = {
      id: 'x',
      key: 'A',
      type: 'sensitive',
      target: ['production', 'preview', 'development'],
    };
    const { deps, calls } = world({ remote: [outside] });
    expect(await main(['all', 'push'], deps)).toBe(1);
    expect(calls.some(({ method }) => method === 'POST')).toBe(true);
  });

  test('with nothing to change it does not ask', async () => {
    const { deps, logs, calls } = world({ answer: null });
    deps.resolve = async () => ({ templates: [], vars: {} });
    expect(await main(['all', 'push'], deps)).toBe(0);
    expect(logs).toContain('Nothing to change.');
    expect(calls).toHaveLength(1);
  });
});
