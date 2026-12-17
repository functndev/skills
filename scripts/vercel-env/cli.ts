/**
 * Pure core of the command line of `index.ts`: what the
 * arguments mean and what the help says. No I/O here.
 */
import { TARGETS, type Target } from './plan';
import { box, painter } from './style';

export type Command =
  | { kind: 'help' }
  | { kind: 'error'; message: string }
  | { kind: 'run'; targets: readonly Target[]; action: Action };

/** `plan` is the dry run: report only. */
export type Action = 'plan' | 'push' | 'pull';

const ACTIONS: readonly string[] = ['push', 'pull'];

const error = (message: string): Command => ({ kind: 'error', message });

/** `<target|all> [push|pull]`; without a verb it is a dry run. */
export const parseCommand = (argv: readonly string[]): Command => {
  const [first, second, ...rest] = argv;
  if (
    first === undefined ||
    argv.some((arg) => ['-h', '--help', 'help'].includes(arg))
  ) {
    return { kind: 'help' };
  }
  if (ACTIONS.includes(first)) {
    return error(`${first} which target? Name one, or use \`all\`.`);
  }
  const named = TARGETS.find((target) => target === first);
  const targets = first === 'all' ? TARGETS : named ? [named] : [];
  if (targets.length === 0) {
    return error(`Unknown target "${first}".`);
  }
  if (second !== undefined && !ACTIONS.includes(second)) {
    return error(`Unknown argument "${second}". Use \`push\` or \`pull\`.`);
  }
  if (rest.length > 0) {
    return error(`Unexpected argument "${rest[0]}".`);
  }
  return {
    kind: 'run',
    targets,
    action: second === 'push' || second === 'pull' ? second : 'plan',
  };
};

/** Number of variables a template defines (commented-out lines don't count). */
export const countKeys = (template: string): number =>
  (template.match(/^[A-Za-z_][A-Za-z0-9_]*=/gm) ?? []).length;

export type TemplateInfo = {
  target: Target;
  /** The target's layer, `undefined` if the file doesn't exist. */
  layer: { file: string; keys: number } | undefined;
  layerFile: string;
};

export const helpText = (
  project: string,
  base: { file: string; keys: number },
  templates: readonly TemplateInfo[],
): string => {
  const width = Math.max(...templates.map(({ target }) => target.length));
  const rows = templates.map(({ target, layer, layerFile }) =>
    [
      `  ${target.padEnd(width)}  ${base.file} (${base.keys} keys)`,
      layer
        ? ` + ${layer.file} (${layer.keys} keys)`
        : `   (no ${layerFile}, base only)`,
    ].join(''),
  );
  return [
    `Syncs the environment variables of ${project} on Vercel with 1Password.`,
    '',
    'Usage',
    '  bun run env:vercel <target> [push|pull]',
    '',
    `  <target>  ${[...TARGETS, 'all'].join(' | ')}`,
    '  push      write to Vercel; without a verb nothing is changed (dry run)',
    '  pull      write what the templates resolve to into .env.vercel.<target>',
    '            (from 1Password only; plaintext secrets, gitignored)',
    '',
    'Examples',
    '  bun run env:vercel all           dry run for every target',
    '  bun run env:vercel preview push  write the preview target',
    '  bun run env:vercel all pull      write a local file per target to look at',
    '',
    'Templates',
    ...rows,
    '',
    'Entries shared by several targets can only be cleaned up with `all`.',
  ].join('\n');
};

/**
 * The banner every run starts with: an empty line, who made it and what it is
 * in an orange box, then the project, the targets of the run and the templates
 * it reads.
 */
export const headerText = (
  project: string,
  targets: readonly string[],
  templates: readonly string[],
  { color = false }: { color?: boolean } = {},
): string => {
  const paint = painter(color);
  const banner = box(
    [
      { text: 'functn', style: 'orange-bold' },
      { text: 'vercel-env-uploader', style: 'orange-dim' },
    ],
    paint,
  );
  // Everything lines up with the box's left edge, one space in.
  const section = (name: string, items: readonly string[]) => [
    '',
    ` ${paint('dim', name)}`,
    ...(items.length === 0
      ? [`   ${paint('dim', '(none found)')}`]
      : items.map((item) => `   - ${item}`)),
  ];
  return [
    '',
    ...banner,
    ...section('vercel-project:', [project]),
    ...section('targets:', targets),
    ...section('templates:', templates),
  ].join('\n');
};

/** What a dry run ends with, boxed so it isn't overlooked. */
export const dryRunNotice = ({
  color = false,
}: { color?: boolean } = {}): string =>
  box(
    [
      { text: 'Dry run, nothing written.', style: 'bold' },
      { text: 'Add `push` to write.', style: 'bold' },
    ],
    painter(color),
  ).join('\n');
