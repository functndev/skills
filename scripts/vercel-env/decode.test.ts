import { describe, expect, test } from 'bun:test';
import {
  type Result,
  array,
  decode,
  nullish,
  object,
  oneOf,
  parseJson,
  string,
} from './decode';

/** The message of a failed result ('ok' if it succeeded, so a test fails). */
const errorOf = (result: Result<unknown>): string =>
  result.ok ? 'ok' : result.error;

describe('string', () => {
  test('accepts a string, rejects the rest by kind', () => {
    expect(string('x', 'p')).toEqual({ ok: true, value: 'x' });
    expect(errorOf(string(1, 'p'))).toBe('p: expected a string, got number');
    expect(errorOf(string(null, 'p'))).toBe('p: expected a string, got null');
    expect(errorOf(string([], 'p'))).toBe('p: expected a string, got an array');
  });
});

describe('nullish', () => {
  test('null and undefined become undefined, the rest is decoded', () => {
    const decoder = nullish(string);
    expect(decoder(null, 'p')).toEqual({ ok: true, value: undefined });
    expect(decoder(undefined, 'p')).toEqual({ ok: true, value: undefined });
    expect(decoder('x', 'p')).toEqual({ ok: true, value: 'x' });
    expect(decoder(1, 'p').ok).toBe(false);
  });
});

describe('array', () => {
  test('decodes every element and names the first bad index', () => {
    expect(array(string)(['a', 'b'], 'p')).toEqual({
      ok: true,
      value: ['a', 'b'],
    });
    expect(errorOf(array(string)(['a', 2, 3], 'p'))).toBe(
      'p[1]: expected a string, got number',
    );
    expect(errorOf(array(string)('a', 'p'))).toBe(
      'p: expected an array, got string',
    );
  });
});

describe('oneOf', () => {
  const decoder = oneOf('a string or an array', string, array(string));

  test('takes the first decoder that accepts', () => {
    expect(decoder('a', 'p')).toEqual({ ok: true, value: 'a' });
    expect(decoder(['a'], 'p')).toEqual({ ok: true, value: ['a'] });
  });

  test('says what was wanted when none accepts', () => {
    expect(errorOf(decoder(1, 'p'))).toBe(
      'p: expected a string or an array, got number',
    );
  });
});

describe('object', () => {
  const decoder = object({ id: string, note: nullish(string) });

  test('decodes the listed fields and ignores the others', () => {
    expect(decoder({ id: 'a', extra: 1 }, 'p')).toEqual({
      ok: true,
      value: { id: 'a', note: undefined },
    });
  });

  test('names the path of a bad or missing field', () => {
    expect(errorOf(decoder({ id: 1 }, 'p'))).toBe(
      'p.id: expected a string, got number',
    );
    expect(errorOf(decoder({}, 'p'))).toBe(
      'p.id: expected a string, got undefined',
    );
    expect(errorOf(decoder(null, 'p'))).toBe('p: expected an object, got null');
    expect(errorOf(decoder([], 'p'))).toBe(
      'p: expected an object, got an array',
    );
  });

  test('nests', () => {
    const nested = object({ list: array(decoder) });
    expect(errorOf(nested({ list: [{ id: 'a' }, { id: 2 }] }, 'p'))).toBe(
      'p.list[1].id: expected a string, got number',
    );
  });
});

describe('decode', () => {
  test('returns the value or throws naming what was unexpected', () => {
    expect(decode(string, 'x', 'thing')).toBe('x');
    expect(() => decode(string, 1, 'thing')).toThrow(
      'Unexpected thing: response: expected a string, got number',
    );
  });

  test('never puts the offending value into the message', () => {
    expect(() => decode(string, { secret: 'hunter2' }, 'thing')).toThrow(
      /got object$/,
    );
    try {
      decode(object({ id: string }), { id: 'sk_live_123456', x: 1 }, 'thing');
      decode(object({ id: array(string) }), { id: 'sk_live_123456' }, 'thing');
    } catch (error) {
      expect(String(error)).not.toContain('sk_live_123456');
    }
  });
});

describe('parseJson', () => {
  test('parses JSON, and an empty body is {}', () => {
    expect(parseJson('{"a":1}')).toEqual({ a: 1 });
    expect(parseJson('')).toEqual({});
    expect(parseJson('  \n')).toEqual({});
  });

  test('a body that is not JSON is reported without quoting any of it', () => {
    expect(() => parseJson('Update available: sk_live_123456')).toThrow(
      'the response is not valid JSON',
    );
    try {
      parseJson('Update available: sk_live_123456');
    } catch (error) {
      expect(String(error)).not.toContain('sk_live');
    }
  });
});
