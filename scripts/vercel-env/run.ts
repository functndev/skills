/**
 * What each command does, with everything impure handed in (`Deps`), so it can
 * be tested with fakes. Returns the exit code; nothing here exits the process.
 */
import { type Action, type Command, dryRunNotice, parseCommand } from './cli';
import type { Config } from './config';
import { dotenvFile, formatDotenv } from './dotenv';
import {
  type Desired,
  type RemoteVar,
  TARGETS,
  type Target,
  planSync,
  upsertBody,
} from './plan';
import {
  type Progress,
  confirmation,
  formatPlan,
  interruption,
} from './report';
import { decodeEnvs, decodeWriteFailures } from './schema';
import type { EnvVars } from './template';
import type { Request } from './vercel-api';

export type Deps = {
  config: Config;
  /** The templates of a target and what they resolve to (1Password). */
  resolve: (target: Target) => Promise<{ templates: string[]; vars: EnvVars }>;
  request: Request;
  /** The answer to a question, `null` if there is no one to ask. */
  ask: (question: string) => string | null;
  writeSecretFile: (file: string, text: string) => void;
  /** Whether the report may use ANSI colors. */
  color: boolean;
  /** The banner for a run that works on these targets. */
  header: (targets: readonly Target[]) => string;
  help: () => string;
  log: (line: string) => void;
  error: (line: string) => void;
};

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const resolveAll = async (
  targets: readonly Target[],
  { resolve }: Deps,
): Promise<Desired> => {
  const desired: Desired = {};
  for (const target of targets) {
    desired[target] = (await resolve(target)).vars;
  }
  return desired;
};

const fetchRemote = async ({
  request,
  config,
}: Deps): Promise<readonly RemoteVar[]> =>
  decodeEnvs(await request('GET', `/v10/projects/${config.project}/env`));

/** Plans and reports; what `plan` and `push` have in common. */
const report = async (targets: readonly Target[], deps: Deps) => {
  const remote = await fetchRemote(deps);
  const desired = await resolveAll(targets, deps);
  const plan = planSync(desired, remote);
  deps.log(formatPlan(plan, { color: deps.color }).join('\n'));
  return { desired, plan };
};

const plan = async (targets: readonly Target[], deps: Deps) => {
  await report(targets, deps);
  deps.log(`\n${dryRunNotice({ color: deps.color })}`);
  return 0;
};

/** Only needs 1Password: Vercel isn't touched. */
const pull = async (targets: readonly Target[], deps: Deps) => {
  deps.log('');
  for (const target of targets) {
    const { templates, vars } = await deps.resolve(target);
    const file = dotenvFile(target);
    deps.writeSecretFile(file, formatDotenv(target, templates, vars));
    deps.log(`${file}: written`);
  }
  return 0;
};

const push = async (targets: readonly Target[], deps: Deps) => {
  const { desired, plan } = await report(targets, deps);
  const question = confirmation(plan);
  if (question === undefined) {
    deps.log('Nothing to change.');
  } else if (!/^y(es)?$/i.test(deps.ask(question) ?? '')) {
    deps.error('Aborted, nothing changed.');
    return 1;
  }

  const { request, config } = deps;
  const progress: Progress = { deleted: 0, written: 0 };
  try {
    for (const { id } of plan.removals) {
      await request('DELETE', `/v9/projects/${config.project}/env/${id}`);
      progress.deleted += 1;
    }
    if (plan.removals.length > 0) {
      deps.log(`  deleted: ${plan.removals.length}`);
    }
    for (const target of targets) {
      const body = upsertBody(plan, desired, target);
      if (body.length === 0) {
        continue;
      }
      const failures = decodeWriteFailures(
        await request('POST', `/v10/projects/${config.project}/env`, body),
      );
      progress.written += body.length - failures.length;
      if (failures.length > 0) {
        throw new Error(`${failures.length} failed: ${failures.join('; ')}`);
      }
      deps.log(`  written (${target}): ${body.length}`);
    }
  } catch (error) {
    deps.error(`${messageOf(error)}\n${interruption(progress, plan)}`);
    return 1;
  }
  // A push that had to skip entries is incomplete.
  return plan.conflicts.length > 0 ? 1 : 0;
};

const ACTIONS: Record<
  Action,
  (targets: readonly Target[], deps: Deps) => Promise<number>
> = { plan, push, pull };

const run = async (
  command: Extract<Command, { kind: 'run' }>,
  deps: Deps,
): Promise<number> => {
  deps.log(deps.header(command.targets));
  try {
    return await ACTIONS[command.action](command.targets, deps);
  } catch (error) {
    deps.error(messageOf(error));
    return 1;
  }
};

/** Exit codes: 0 done (also help and every dry run), 1 failed or skipped
 * entries on a push, 2 wrong usage. */
export const main = async (
  argv: readonly string[],
  deps: Deps,
): Promise<number> => {
  const command = parseCommand(argv);
  if (command.kind === 'help') {
    deps.log(`${deps.header(TARGETS)}\n\n${deps.help()}`);
    return 0;
  }
  if (command.kind === 'error') {
    deps.error(
      `${deps.header(TARGETS)}\n\n${command.message}\n\n${deps.help()}`,
    );
    return 2;
  }
  return run(command, deps);
};
