/**
 * Pure core of this tool: which Vercel environment variables each target
 * should have and what has to change in Vercel to get there. No I/O here.
 *
 * Model: one Vercel entry per key and target. Entries that cover several
 * targets are deleted and recreated per target, as are entries that no
 * template references.
 */
import type { EnvVars } from './template';

export const TARGETS = ['production', 'preview'] as const;
export type Target = (typeof TARGETS)[number];

/**
 * `NEXT_PUBLIC_*` ends up in the browser bundle anyway, so it stays readable
 * in Vercel; everything else is sensitive (can't be read back).
 */
export const typeOf = (key: string): 'plain' | 'sensitive' =>
  key.startsWith('NEXT_PUBLIC_') ? 'plain' : 'sensitive';

/** What `GET /v10/projects/{id}/env` returns per variable (no values). */
export type RemoteVar = {
  id: string;
  key: string;
  type: string;
  target?: readonly string[] | string | null;
  gitBranch?: string | null;
};

const targetsOf = (remote: RemoteVar): readonly string[] =>
  typeof remote.target === 'string' ? [remote.target] : (remote.target ?? []);

export type Desired = Partial<Record<Target, EnvVars>>;

export type Write = {
  target: Target;
  key: string;
  /** `update`: a single-target entry exists and is overwritten. */
  mode: 'create' | 'update';
};

export type Removal = {
  id: string;
  key: string;
  targets: readonly string[];
};

export type Conflict = {
  key: string;
  targets: readonly string[];
  reason: string;
};

export type Plan = {
  writes: Write[];
  /** Deleted before writing; the run asks for confirmation first. */
  removals: Removal[];
  /** Can't be fixed by this run (touches targets it doesn't sync). */
  conflicts: Conflict[];
};

/** What the plan does with one existing Vercel entry. */
type Verdict =
  /** None of its targets is part of this run. */
  | { kind: 'ignore' }
  /** It also covers targets this run doesn't sync, so it can't be touched. */
  | { kind: 'conflict'; outside: readonly string[] }
  /** Single-target and wanted: stays, and is overwritten in place. */
  | { kind: 'keep'; target: Target }
  /** Shared, duplicated or in no template: deleted, then recreated if wanted. */
  | { kind: 'remove' };

type Judged = {
  entry: RemoteVar;
  targets: readonly string[];
  verdict: Verdict;
};

/** Target and key are unambiguous: env var names have no `:`. */
const slotOf = (target: Target, key: string): string => `${target}:${key}`;

/**
 * Compares what the synced targets should have with what Vercel has. Vercel's
 * system variables and branch-specific entries are left alone, and so are
 * entries of targets that aren't synced. An entry stays if it is single-target
 * and its target's template references it. Any other entry is removed if all
 * its targets are synced in this run (what the templates still want of it is
 * recreated per target); otherwise it is a conflict, and its key isn't
 * written for the targets it covers.
 */
export const planSync = (
  desired: Desired,
  remote: readonly RemoteVar[],
): Plan => {
  const synced = TARGETS.filter((target) => desired[target]);
  const isSynced = (target: string): target is Target =>
    synced.some((candidate) => candidate === target);
  const wanted = (key: string, target: Target): boolean =>
    key in (desired[target] ?? {});

  const classify = (entry: RemoteVar, targets: readonly string[]): Verdict => {
    const inRun = targets.filter(isSynced);
    const outside = targets.filter((target) => !isSynced(target));
    const [only] = inRun;
    if (inRun.length === 0) {
      return { kind: 'ignore' };
    }
    if (outside.length > 0) {
      return { kind: 'conflict', outside };
    }
    if (targets.length === 1 && wanted(entry.key, only)) {
      return { kind: 'keep', target: only };
    }
    return { kind: 'remove' };
  };

  const judged: Judged[] = remote
    .filter((entry) => entry.type !== 'system' && !entry.gitBranch)
    .map((entry) => {
      const targets = targetsOf(entry);
      return { entry, targets, verdict: classify(entry, targets) };
    });

  // Two single-target entries for one key and target: the first stays.
  const keeps = judged.flatMap(({ entry, targets, verdict }) =>
    verdict.kind === 'keep'
      ? [{ entry, targets, slot: slotOf(verdict.target, entry.key) }]
      : [],
  );
  const bySlot = Object.groupBy(keeps, ({ slot }) => slot);
  const kept = new Set(Object.keys(bySlot));

  const removal = ({
    entry,
    targets,
  }: Pick<Judged, 'entry' | 'targets'>): Removal => ({
    id: entry.id,
    key: entry.key,
    targets,
  });

  const removals: Removal[] = [
    ...judged.filter(({ verdict }) => verdict.kind === 'remove').map(removal),
    ...Object.values(bySlot).flatMap((group = []) =>
      group.slice(1).map(removal),
    ),
  ];

  const conflicts: Conflict[] = judged.flatMap(({ entry, targets, verdict }) =>
    verdict.kind === 'conflict'
      ? [
          {
            key: entry.key,
            targets,
            reason: `also in ${verdict.outside.join(', ')}, which this run doesn't sync`,
          },
        ]
      : [],
  );
  const blocked = new Set(
    conflicts.flatMap(({ key, targets }) =>
      targets.filter(isSynced).map((target) => slotOf(target, key)),
    ),
  );

  const writes = synced.flatMap((target) =>
    Object.keys(desired[target] ?? {})
      .sort()
      .filter((key) => !blocked.has(slotOf(target, key)))
      .map((key): Write => ({
        target,
        key,
        mode: kept.has(slotOf(target, key)) ? 'update' : 'create',
      })),
  );

  const byKey = (a: { key: string }, b: { key: string }) =>
    a.key.localeCompare(b.key);
  return {
    writes,
    removals: removals.sort(byKey),
    conflicts: conflicts.sort(byKey),
  };
};

/** The request body that writes the planned variables of one target. */
export const upsertBody = (plan: Plan, desired: Desired, target: Target) =>
  plan.writes
    .filter((write) => write.target === target)
    .map(({ key }) => ({
      key,
      value: desired[target]?.[key],
      type: typeOf(key),
      target: [target],
    }));
