/**
 * Checks of this repository's env templates (not of the `env:vercel` tool):
 * what the project relies on to stay safe.
 */
import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';

// Keys whose value in vercel.tpl is known to every developer (a shared signing
// secret, always-pass bot-protection test keys): production must override them.
// Per project: e.g. 'TURNSTILE_SECRET_KEY', 'NEXT_PUBLIC_TURNSTILE_SITE_KEY'.
const PRODUCTION_OVERRIDES: string[] = [];

const TEMPLATES = [
  '.env.tpl',
  'vercel.tpl',
  'vercel.production.tpl',
  'vercel.preview.tpl',
].filter((file) => existsSync(file));

const keysOf = (file: string) =>
  [...readFileSync(file, 'utf8').matchAll(/^([A-Z][A-Z0-9_]*)=/gm)].map(
    ([, key]) => key,
  );

describe('the templates', () => {
  test.each(TEMPLATES)('%s has no key twice', (file) => {
    const keys = keysOf(file);
    expect(keys.length).toBe(new Set(keys).size);
  });

  test('vercel.production.tpl overrides the defaults every developer knows', () => {
    const keys = keysOf('vercel.production.tpl');
    expect(PRODUCTION_OVERRIDES.filter((key) => !keys.includes(key))).toEqual(
      [],
    );
  });
});
