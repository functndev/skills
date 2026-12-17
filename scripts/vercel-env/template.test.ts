import { describe, expect, test } from 'bun:test';
import { mergeLayers, parseEnv } from './template';

describe('parseEnv', () => {
  test('reads KEY=value lines and skips comments and blanks', () => {
    expect(parseEnv('# comment\n\nA=1\n  B=two words \n')).toEqual({
      A: '1',
      B: 'two words',
    });
  });

  test('keeps = inside of values', () => {
    expect(parseEnv('URL=https://x.test/?a=b')).toEqual({
      URL: 'https://x.test/?a=b',
    });
  });

  test('drops empty values', () => {
    expect(parseEnv('A=\nB=1')).toEqual({ B: '1' });
    expect(parseEnv('A=""\nB=\'\'')).toEqual({});
  });

  test('takes the text inside one matching pair of quotes', () => {
    expect(parseEnv('A="two words #1"\nB=\'x y\'')).toEqual({
      A: 'two words #1',
      B: 'x y',
    });
  });

  test('keeps unmatched, mixed and inner quotes as they are', () => {
    expect(parseEnv('A="open\nB="x\'\nC=say "hi"\nD=""x""')).toEqual({
      A: '"open',
      B: '"x\'',
      C: 'say "hi"',
      D: '"x"',
    });
  });

  test('does not process escapes or expansion', () => {
    expect(parseEnv('A="a\\nb $HOME"')).toEqual({ A: 'a\\nb $HOME' });
  });
});

describe('mergeLayers', () => {
  test('later layers win key by key and can add keys', () => {
    expect(mergeLayers({ A: '1', B: '1' }, { B: '2', C: '2' })).toEqual({
      A: '1',
      B: '2',
      C: '2',
    });
  });
});
