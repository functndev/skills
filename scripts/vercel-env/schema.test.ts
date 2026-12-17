import { describe, expect, test } from 'bun:test';
import { decodeEnvs, decodeWriteFailures } from './schema';

const entry = {
  id: 'abc',
  key: 'A',
  type: 'sensitive',
  target: ['production'],
  // Vercel returns much more, including values; none of it is read.
  value: 'eyJ2IjoidjIi',
  createdAt: 1,
  configurationId: null,
};

describe('decodeEnvs', () => {
  test('reads what the plan needs and ignores the rest', () => {
    expect(decodeEnvs({ envs: [entry], pagination: { count: 1 } })).toEqual([
      {
        id: 'abc',
        key: 'A',
        type: 'sensitive',
        target: ['production'],
        gitBranch: undefined,
      },
    ]);
  });

  test('accepts target as a string, missing, or null', () => {
    const [a, b, c] = decodeEnvs({
      envs: [
        { ...entry, target: 'preview' },
        { ...entry, target: undefined },
        { ...entry, target: null, gitBranch: 'develop' },
      ],
    });
    expect([a.target, b.target, c.target]).toEqual([
      'preview',
      undefined,
      undefined,
    ]);
    expect(c.gitBranch).toBe('develop');
  });

  test('says where a response is not as expected, without its values', () => {
    expect(() => decodeEnvs({})).toThrow(
      'Unexpected response of the Vercel API: response.envs: expected an array, got undefined',
    );
    expect(() =>
      decodeEnvs({ envs: [entry, { ...entry, id: undefined }] }),
    ).toThrow('response.envs[1].id: expected a string, got undefined');
    expect(() => decodeEnvs({ envs: [{ ...entry, target: 5 }] })).toThrow(
      'response.envs[0].target: expected a string or an array, got number',
    );
    try {
      decodeEnvs({ envs: [{ ...entry, key: 7 }] });
    } catch (error) {
      expect(String(error)).not.toContain('eyJ2IjoidjIi');
    }
  });
});

describe('decodeWriteFailures', () => {
  test('is empty without failures, else the messages', () => {
    expect(decodeWriteFailures({ created: [{}], failed: [] })).toEqual([]);
    expect(decodeWriteFailures({})).toEqual([]);
    expect(
      decodeWriteFailures({
        failed: [
          { error: { code: 'x', message: 'too long' } },
          { error: { message: 'taken' } },
        ],
      }),
    ).toEqual(['too long', 'taken']);
  });

  test('rejects a failure without a message', () => {
    expect(() => decodeWriteFailures({ failed: [{ error: {} }] })).toThrow(
      'response.failed[0].error.message: expected a string, got undefined',
    );
  });
});
