import { describe, expect, test } from 'bun:test';
import { remote } from './fixtures';
import { planSync, typeOf, upsertBody } from './plan';

describe('typeOf', () => {
  test('only NEXT_PUBLIC_ variables are plain', () => {
    expect(typeOf('NEXT_PUBLIC_GTM_ID')).toBe('plain');
    expect(typeOf('HUBSPOT_SERVICE_KEY')).toBe('sensitive');
  });
});

const both = { A: '1', B: '2' };

describe('planSync', () => {
  test('creates what is missing and overwrites own single-target entries', () => {
    const plan = planSync({ production: both }, [remote('A', ['production'])]);
    expect(plan.writes).toEqual([
      { target: 'production', key: 'A', mode: 'update' },
      { target: 'production', key: 'B', mode: 'create' },
    ]);
    expect(plan.removals).toEqual([]);
    expect(plan.conflicts).toEqual([]);
  });

  test('leaves system variables and branch-specific entries alone', () => {
    const plan = planSync({ production: {} }, [
      remote('VERCEL_URL', ['production'], { type: 'system' }),
      remote('A', ['production'], { gitBranch: 'develop' }),
    ]);
    expect(plan).toEqual({ writes: [], removals: [], conflicts: [] });
  });

  test('ignores entries of targets that are not part of the run', () => {
    const plan = planSync({ production: { A: '1' } }, [
      remote('Z', ['preview']),
      remote('Y', ['development']),
    ]);
    expect(plan.removals).toEqual([]);
    expect(plan.conflicts).toEqual([]);
  });

  test('removes an entry no template references', () => {
    const plan = planSync({ production: { A: '1' } }, [
      remote('A', ['production']),
      remote('Z', ['production']),
    ]);
    expect(plan.removals).toEqual([
      { id: 'Z-production', key: 'Z', targets: ['production'] },
    ]);
  });

  test('an entry shared by synced targets is removed and recreated per target', () => {
    const plan = planSync({ production: { A: '1' }, preview: { A: '1' } }, [
      remote('A', ['production', 'preview']),
    ]);
    expect(plan.removals.map(({ id }) => id)).toEqual(['A-production+preview']);
    expect(plan.writes).toEqual([
      { target: 'production', key: 'A', mode: 'create' },
      { target: 'preview', key: 'A', mode: 'create' },
    ]);
  });

  test('a shared entry no target wants is removed and nothing is written', () => {
    const plan = planSync({ production: {}, preview: {} }, [
      remote('A', ['production', 'preview']),
    ]);
    expect(plan.removals).toHaveLength(1);
    expect(plan.writes).toEqual([]);
  });

  test('a shared key that only one target wants is written for that target only', () => {
    const plan = planSync({ production: { A: '1' }, preview: {} }, [
      remote('A', ['production', 'preview']),
    ]);
    expect(plan.removals).toHaveLength(1);
    expect(plan.writes).toEqual([
      { target: 'production', key: 'A', mode: 'create' },
    ]);
  });

  test('an entry that covers a target outside of this run is a conflict', () => {
    const outside = planSync({ production: { A: '1' }, preview: { A: '1' } }, [
      remote('A', ['production', 'preview', 'development']),
    ]);
    expect(outside.conflicts).toEqual([
      {
        key: 'A',
        targets: ['production', 'preview', 'development'],
        reason: "also in development, which this run doesn't sync",
      },
    ]);
    expect(outside.removals).toEqual([]);
    expect(outside.writes).toEqual([]);

    const oneTarget = planSync({ preview: { A: '1' } }, [
      remote('A', ['production', 'preview']),
    ]);
    expect(oneTarget.conflicts).toHaveLength(1);
    expect(oneTarget.writes).toEqual([]);
  });

  test('a duplicate single-target entry is removed', () => {
    const first = remote('A', ['preview']);
    const second = { ...remote('A', ['preview']), id: 'other' };
    const plan = planSync({ preview: { A: '1' } }, [first, second]);
    expect(plan.removals).toEqual([
      { id: 'other', key: 'A', targets: ['preview'] },
    ]);
    expect(plan.writes).toEqual([
      { target: 'preview', key: 'A', mode: 'update' },
    ]);
  });

  test('keeps the first of several duplicates, removes all the others', () => {
    const entries = ['first', 'second', 'third'].map((id) => ({
      ...remote('A', ['preview']),
      id,
    }));
    const plan = planSync({ preview: { A: '1' } }, entries);
    expect(plan.removals.map(({ id }) => id)).toEqual(['second', 'third']);
    expect(plan.writes).toEqual([
      { target: 'preview', key: 'A', mode: 'update' },
    ]);
  });

  test('accepts a target given as a plain string', () => {
    const plan = planSync({ production: { A: '1' } }, [
      { id: '1', key: 'A', type: 'plain', target: 'production' },
    ]);
    expect(plan.writes[0].mode).toBe('update');
  });
});

describe('upsertBody', () => {
  test('writes one entry per key for exactly this target', () => {
    const desired = { preview: { NEXT_PUBLIC_X: 'x', SECRET: 's' } };
    const plan = planSync(desired, []);
    expect(upsertBody(plan, desired, 'preview')).toEqual([
      { key: 'NEXT_PUBLIC_X', value: 'x', type: 'plain', target: ['preview'] },
      { key: 'SECRET', value: 's', type: 'sensitive', target: ['preview'] },
    ]);
  });

  test('leaves out the other targets', () => {
    const desired = { production: { A: '1' }, preview: { B: '2' } };
    const plan = planSync(desired, []);
    expect(upsertBody(plan, desired, 'production').map((e) => e.key)).toEqual([
      'A',
    ]);
  });
});
