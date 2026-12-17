import { describe, expect, test } from 'bun:test';
import {
  countKeys,
  dryRunNotice,
  headerText,
  helpText,
  parseCommand,
} from './cli';

describe('parseCommand', () => {
  test('no arguments and --help show the help', () => {
    expect(parseCommand([])).toEqual({ kind: 'help' });
    expect(parseCommand(['preview', '--help'])).toEqual({ kind: 'help' });
    expect(parseCommand(['-h'])).toEqual({ kind: 'help' });
  });

  test('a target alone is a dry run', () => {
    expect(parseCommand(['preview'])).toEqual({
      kind: 'run',
      targets: ['preview'],
      action: 'plan',
    });
  });

  test('push writes; all is every target', () => {
    expect(parseCommand(['production', 'push'])).toEqual({
      kind: 'run',
      targets: ['production'],
      action: 'push',
    });
    expect(parseCommand(['all', 'push'])).toEqual({
      kind: 'run',
      targets: ['production', 'preview'],
      action: 'push',
    });
  });

  test('pull is a verb too', () => {
    expect(parseCommand(['preview', 'pull'])).toEqual({
      kind: 'run',
      targets: ['preview'],
      action: 'pull',
    });
  });

  test('a bare push or pull is an error, never "everything"', () => {
    expect(parseCommand(['push']).kind).toBe('error');
    expect(parseCommand(['pull']).kind).toBe('error');
  });

  test.each(['prod', 'staging', 'constructor', 'toString', '__proto__'])(
    '%s is not a target',
    (name) => {
      expect(parseCommand([name]).kind).toBe('error');
      expect(parseCommand([name, 'push']).kind).toBe('error');
    },
  );

  test('unknown or extra arguments are errors', () => {
    expect(parseCommand(['staging']).kind).toBe('error');
    expect(parseCommand(['preview', '--apply']).kind).toBe('error');
    expect(parseCommand(['preview', 'push', 'now']).kind).toBe('error');
  });
});

describe('countKeys', () => {
  test('counts definitions, not comments', () => {
    expect(countKeys('# A=1\nA=op://x\n\nB=2\n  # C=3')).toBe(2);
  });
});

describe('helpText', () => {
  const text = helpText('shop', { file: 'vercel.tpl', keys: 3 }, [
    {
      target: 'production',
      layer: { file: 'vercel.production.tpl', keys: 2 },
      layerFile: 'vercel.production.tpl',
    },
    { target: 'preview', layer: undefined, layerFile: 'vercel.preview.tpl' },
  ]);

  test('shows how to call it', () => {
    expect(text).toContain('bun run env:vercel <target> [push|pull]');
    expect(text).toContain('Syncs the environment variables of shop');
  });

  test('breaks down the templates per target', () => {
    expect(text).toContain(
      'vercel.tpl (3 keys) + vercel.production.tpl (2 keys)',
    );
    expect(text).toContain('(no vercel.preview.tpl, base only)');
  });
});

describe('headerText', () => {
  const header = headerText(
    'shop',
    ['production', 'preview'],
    ['vercel.tpl', 'vercel.production.tpl'],
  );
  const lines = header.split('\n');

  test('names the maker and the tool in a box', () => {
    expect(lines.slice(0, 5)).toEqual([
      '',
      '  ┌─────────────────────┐',
      '  │ functn              │',
      '  │ vercel-env-uploader │',
      '  └─────────────────────┘',
    ]);
  });

  test('then the project, targets and templates, one per line', () => {
    expect(lines.slice(5)).toEqual([
      '',
      ' vercel-project:',
      '   - shop',
      '',
      ' targets:',
      '   - production',
      '   - preview',
      '',
      ' templates:',
      '   - vercel.tpl',
      '   - vercel.production.tpl',
    ]);
  });

  test('says so when no template exists', () => {
    expect(headerText('shop', ['preview'], [])).toContain('(none found)');
  });

  test('the box and its text are orange, the name dimmer than the maker', () => {
    const colored = headerText('shop', ['preview'], ['t'], {
      color: true,
    }).split('\n');
    expect(colored[1]).toContain('\u001b[38;5;208m');
    expect(colored[2]).toContain('\u001b[1;38;5;208mfunctn');
    expect(colored[3]).toContain('\u001b[2;38;5;208mvercel-env-uploader');
  });

  test('color only adds escape codes', () => {
    const plain = headerText('shop', ['preview'], ['t'], {
      color: true,
    }).replace(/\u001b\[[\d;]+m/g, '');
    expect(plain).toBe(headerText('shop', ['preview'], ['t']));
  });
});

describe('dryRunNotice', () => {
  test('is a box with the message and how to write', () => {
    expect(dryRunNotice().split('\n')).toEqual([
      '  ┌───────────────────────────┐',
      '  │ Dry run, nothing written. │',
      '  │ Add `push` to write.      │',
      '  └───────────────────────────┘',
    ]);
  });

  test('color only adds escape codes', () => {
    expect(dryRunNotice({ color: true }).replace(/\u001b\[[\d;]+m/g, '')).toBe(
      dryRunNotice(),
    );
  });
});
