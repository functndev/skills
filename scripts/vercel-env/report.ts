/**
 * What a run tells the user, as text: the plan as a diff-style report, the
 * question a push asks, and what to say when a push stops. Pure.
 */
import { type Plan, TARGETS, type Write } from './plan';
import { painter } from './style';

const rank = (target: string): number => {
  const index = TARGETS.findIndex((known) => known === target);
  return index < 0 ? TARGETS.length : index;
};
const byTarget = (a: string, b: string): number =>
  rank(a) - rank(b) || a.localeCompare(b);
const sortedTargets = (targets: readonly string[]): string[] =>
  [...targets].sort(byTarget);

/** `!` is an entry the run can't touch (see `Plan.conflicts`). */
type Marker = '+' | '~' | '-' | '!';
type Line = {
  marker: Marker;
  key: string;
  targets: readonly string[];
  /** Why it is skipped; the same for everything with the same targets. */
  note?: string;
};

/** What one line of the report does; sorted `-` before `+`, so pairs touch. */
const MARKER_ORDER: Record<Marker, number> = { '-': 0, '+': 1, '~': 2, '!': 3 };

/** One line per variable and change, with the targets it applies to. */
const linesOf = ({ writes, removals, conflicts }: Plan): Line[] => [
  ...Object.values(
    Object.groupBy(writes, ({ mode, key }) => `${mode}:${key}`),
  ).flatMap((group = []) =>
    group.length === 0
      ? []
      : [
          {
            marker: group[0].mode === 'create' ? '+' : '~',
            key: group[0].key,
            targets: group.map(({ target }) => target),
          } satisfies Line,
        ],
  ),
  ...removals.map(({ key, targets }): Line => ({ marker: '-', key, targets })),
  ...conflicts.map(({ key, targets, reason }): Line => ({
    marker: '!',
    key,
    targets,
    note: reason,
  })),
];

const label = (targets: readonly string[]): string =>
  `[${sortedTargets(targets).join(', ')}]`;

const COUNTED: readonly [Marker, string][] = [
  ['+', 'to create'],
  ['~', 'to overwrite'],
  ['-', 'to delete'],
  ['!', 'skipped'],
];

const countsOf = (lines: readonly Line[]): string =>
  COUNTED.flatMap(([marker, what]) => {
    const n = lines.filter((line) => line.marker === marker).length;
    return n === 0 ? [] : [`${n} ${what}`];
  }).join(', ');

/** Bigger sets first; sections with skipped entries come last. */
const bySection = (a: readonly Line[], b: readonly Line[]): number => {
  const skipped = (lines: readonly Line[]) =>
    lines.some(({ marker }) => marker === '!') ? 1 : 0;
  return (
    skipped(a) - skipped(b) ||
    b[0].targets.length - a[0].targets.length ||
    byTarget(sortedTargets(a[0].targets)[0], sortedTargets(b[0].targets)[0])
  );
};

/**
 * Human-readable report in the style of a diff, the same for every run: the
 * variables grouped by the set of targets they apply to, `+` create, `~`
 * overwrite, `-` delete (a recreated entry is a `-` and a `+`), `!` skipped,
 * then totals in Vercel entries. Counts in a section are variables. A skipped
 * entry covers a target outside the run, so its set never matches a change.
 * Keys only, never values. `color` adds ANSI colors.
 */
export const formatPlan = (
  plan: Plan,
  { color = false }: { color?: boolean } = {},
): string[] => {
  const paint = painter(color);
  const bySet = Object.values(
    Object.groupBy(linesOf(plan), ({ targets: set }) =>
      sortedTargets(set).join(','),
    ),
  )
    .flatMap((lines = []) => (lines.length === 0 ? [] : [lines]))
    .sort(bySection);

  const sections = bySet.flatMap((lines) => [
    '',
    paint('bold', `${label(lines[0].targets)}  ${countsOf(lines)}`),
    ...(lines[0].note ? [paint('dim', `  ${lines[0].note}`)] : []),
    ...[...lines]
      .sort(
        (a, b) =>
          a.key.localeCompare(b.key) ||
          MARKER_ORDER[a.marker] - MARKER_ORDER[b.marker],
      )
      .map(({ marker, key }) => paint(marker, `  ${marker} ${key}`)),
  ]);

  const entries = (mode: Write['mode']) =>
    plan.writes.filter((write) => write.mode === mode).length;
  const perTarget = bySet.some(
    (lines) =>
      lines[0].targets.length > 1 &&
      lines.some(({ marker }) => marker === '+' || marker === '~'),
  );
  // A zero is dimmed, so the eye goes to what changes.
  const total = (marker: Marker, count: number, what: string) =>
    paint(count > 0 ? marker : 'dim', `  ${marker} ${count} ${what}`);
  return [
    ...sections,
    '',
    ...(perTarget
      ? [
          paint('dim', 'Section counts are variables. A section with several'),
          paint('dim', 'targets writes each variable once per target.'),
          '',
        ]
      : []),
    paint('bold', 'total (Vercel entries):'),
    total('+', entries('create'), 'to create'),
    total('~', entries('update'), 'to overwrite'),
    total('-', plan.removals.length, 'to delete'),
    total('!', plan.conflicts.length, 'skipped'),
  ];
};

/**
 * The question a push asks before changing anything, `undefined` if there is
 * nothing to change.
 */
export const confirmation = ({ writes, removals }: Plan): string | undefined =>
  writes.length + removals.length === 0
    ? undefined
    : removals.length > 0
      ? `Delete ${removals.length} entries and write ${writes.length}? [y/N] `
      : `Write ${writes.length} variables to Vercel? [y/N] `;

/** What a push got through before it stopped. */
export type Progress = { deleted: number; written: number };

/**
 * What to tell the user when a push stops: how far it got, and that running
 * it again finishes the job (the plan is computed anew from what Vercel has).
 */
export const interruption = (
  { deleted, written }: Progress,
  { removals, writes }: Plan,
): string =>
  deleted + written === 0
    ? 'Nothing was changed.'
    : [
        `Stopped part way: deleted ${deleted} of ${removals.length}, written ${written} of ${writes.length}.`,
        'Repeating the same command finishes the sync. Until then the targets may lack variables, and a build started now can fail.',
      ].join('\n');
