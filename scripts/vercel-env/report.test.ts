import { describe, expect, test } from 'bun:test';
import { remote } from './fixtures';
import { type RemoteVar, planSync } from './plan';
import { confirmation, formatPlan, interruption } from './report';

describe('formatPlan', () => {
  const both = ['production', 'preview'];
  const stripColors = (lines: string[]) =>
    lines.map((l) => l.replace(/\u001b\[[\d;]+m/g, ''));
  const report = (
    desired: Parameters<typeof planSync>[0],
    entries: RemoteVar[],
  ) => formatPlan(planSync(desired, entries));

  test('lists keys, never values', () => {
    const lines = report({ production: { A: 'top-secret' }, preview: {} }, [
      remote('Z', both),
    ]).join('\n');
    expect(lines).toContain('+ A');
    expect(lines).toContain('- Z');
    expect(lines).not.toContain('top-secret');
  });

  test('groups variables by the targets they apply to, counting variables', () => {
    const lines = report(
      { production: { A: '1', B: '2' }, preview: { A: '1' } },
      [],
    );
    expect(lines).toContain('[production, preview]  1 to create');
    expect(lines).toContain('[production]  1 to create');
    expect(lines.indexOf('  + A')).toBeGreaterThan(
      lines.indexOf('[production, preview]  1 to create'),
    );
    expect(lines.indexOf('  + B')).toBeGreaterThan(
      lines.indexOf('[production]  1 to create'),
    );
  });

  test('a recreated shared entry is a - and a + that touch', () => {
    const lines = report({ production: { A: '1' }, preview: { A: '1' } }, [
      remote('A', both),
    ]);
    const minus = lines.indexOf('  - A');
    expect(minus).toBeGreaterThan(-1);
    expect(lines[minus + 1]).toBe('  + A');
  });

  test('a narrowed entry leaves one set and joins another', () => {
    const lines = report({ production: { A: '1' }, preview: {} }, [
      remote('A', both),
    ]);
    const shared = lines.indexOf('[production, preview]  1 to delete');
    const production = lines.indexOf('[production]  1 to create');
    expect(lines[shared + 1]).toBe('  - A');
    expect(lines[production + 1]).toBe('  + A');
  });

  test('a deletion nothing replaces has no +', () => {
    const lines = report({ production: {}, preview: {} }, [
      remote('Z', ['preview']),
    ]);
    expect(lines).toContain('[preview]  1 to delete');
    expect(lines.some((line) => line.includes('+ Z'))).toBe(false);
  });

  test('skipped entries are sections too: their targets, a count, the reason, one key per line', () => {
    const lines = report({ production: { A: '1' }, preview: {} }, [
      remote('C', ['production', 'development']),
      remote('D', ['production', 'development']),
    ]);
    const at = lines.indexOf('[production, development]  2 skipped');
    expect(at).toBeGreaterThan(-1);
    expect(lines.slice(at + 1, at + 4)).toEqual([
      "  also in development, which this run doesn't sync",
      '  ! C',
      '  ! D',
    ]);
  });

  test('skipped sections come after the changes', () => {
    const lines = report({ production: { A: '1' }, preview: {} }, [
      remote('C', ['production', 'preview', 'development']),
    ]);
    const skipped = lines.findIndex((line) => line.endsWith('1 skipped'));
    expect(skipped).toBeGreaterThan(lines.indexOf('[production]  1 to create'));
  });

  test('totals are a block, counting Vercel entries (one per variable and target)', () => {
    const lines = report({ production: { A: '1' }, preview: { A: '1' } }, [
      remote('A', both),
    ]);
    expect(lines.slice(-5)).toEqual([
      'total (Vercel entries):',
      '  + 2 to create',
      '  ~ 0 to overwrite',
      '  - 1 to delete',
      '  ! 0 skipped',
    ]);
    expect(lines).toContain('targets writes each variable once per target.');
  });

  test('with nothing to change there are only the totals', () => {
    const lines = formatPlan(planSync({ preview: {} }, []));
    expect(lines).toEqual([
      '',
      'total (Vercel entries):',
      '  + 0 to create',
      '  ~ 0 to overwrite',
      '  - 0 to delete',
      '  ! 0 skipped',
    ]);
  });

  test('colors only add escape codes: + green, - red, ~ yellow, ! magenta', () => {
    const plan = planSync({ production: { A: '1', B: '2' }, preview: {} }, [
      remote('A', ['production']),
      remote('Z', ['production']),
      remote('C', ['production', 'development']),
    ]);
    const plain = formatPlan(plan);
    const colored = formatPlan(plan, { color: true });
    expect(stripColors(colored)).toEqual(plain);
    const find = (marker: string) =>
      colored.find(
        (line) => line.includes(`${marker} `) && line.includes('\u001b'),
      );
    expect(find('+')).toContain('\u001b[32m');
    expect(find('-')).toContain('\u001b[31m');
    expect(find('~')).toContain('\u001b[33m');
    expect(find('!')).toContain('\u001b[35m');
  });
});

describe('confirmation', () => {
  test('asks before writing, and names deletions', () => {
    const write = planSync({ production: { A: '1' } }, []);
    expect(confirmation(write)).toContain('Write 1 variables');
    const withDelete = planSync({ production: { A: '1' } }, [
      remote('Z', ['production']),
    ]);
    expect(confirmation(withDelete)).toContain('Delete 1 entries and write 1');
  });

  test('has nothing to ask when nothing changes', () => {
    expect(confirmation(planSync({ production: {} }, []))).toBeUndefined();
  });
});

describe('interruption', () => {
  const plan = planSync({ production: { A: '1', B: '2' } }, [
    remote('Z', ['production']),
  ]);

  test('says nothing was changed when the push failed at the start', () => {
    expect(interruption({ deleted: 0, written: 0 }, plan)).toBe(
      'Nothing was changed.',
    );
  });

  test('says how far it got and that repeating finishes the job', () => {
    const message = interruption({ deleted: 1, written: 1 }, plan);
    expect(message).toContain('deleted 1 of 1, written 1 of 2');
    expect(message).toContain('Repeating the same command finishes the sync');
  });
});
