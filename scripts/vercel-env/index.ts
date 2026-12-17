#!/usr/bin/env bun
/**
 * Syncs the Vercel environment variables of a project with templates whose
 * values come from 1Password: `vercel.tpl` (every target) and
 * `vercel.<target>.tpl` (overrides and additions of one target).
 *
 *   bun run env:vercel                      # help
 *   bun run env:vercel all                  # dry run: report only
 *   bun run env:vercel preview push         # write one target
 *   bun run env:vercel all pull             # local files .env.vercel.<target>
 *
 * Talks to the API through the Vercel CLI (`vercel login` once). Without the
 * CLI, set VERCEL_TOKEN to an access token and it calls the API directly.
 *
 * One entry per variable and target. A push always asks once before it changes
 * anything. Entries that cover several targets, and entries no template
 * references, are deleted and recreated per target. Entries that also cover a
 * target this run doesn't sync (e.g. `development`) are skipped and reported;
 * fix those in Vercel. A push that skipped entries exits with 1; a dry run
 * always exits with 0. Prints keys, never values. Sensitive variables can't be
 * read back from Vercel, so the report can't tell whether a value changed;
 * `push` overwrites them all. The report is colored like a diff on a terminal
 * (not when piped, or with NO_COLOR set).
 *
 * Layout: the pure core is `template` (reading templates), `plan` (what to
 * change), `report` (what to tell the user), `cli` (arguments, help, banner),
 * `dotenv` and `decode`/`schema` (parsing Vercel's answers); `style` is ANSI.
 * The I/O is in `op` (1Password), `vercel-api` and `files`. `run` is what each
 * command does, with the I/O handed in; this file wires it all together.
 * Nothing here imports from the app. The project is the one `vercel link`
 * made (or VERCEL_PROJECT / VERCEL_TEAM_ID); see `config`.
 */
/* eslint-disable n/no-process-env */
import { type Config, resolveConfig } from './config';
import { headerFor, helpFor, readLinks, writeSecretFile } from './files';
import { makeResolver } from './op';
import { main } from './run';
import { makeRequest } from './vercel-api';

const resolved = (): Config | undefined => {
  try {
    return resolveConfig({
      env: {
        project: process.env.VERCEL_PROJECT,
        teamId: process.env.VERCEL_TEAM_ID,
      },
      links: readLinks(),
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    return undefined;
  }
};

const config = resolved();

// Colors on a terminal, unless NO_COLOR is set (https://no-color.org).
const color = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;

const run = (config: Config): Promise<number> =>
  main(process.argv.slice(2), {
    config,
    resolve: makeResolver(config),
    request: makeRequest(config.teamId, process.env.VERCEL_TOKEN),
    ask: (question) => prompt(question),
    writeSecretFile,
    color,
    header: (targets) => headerFor(config, targets, color),
    help: () => helpFor(config),
    log: (line) => console.log(line),
    error: (line) => console.error(line),
  });

process.exitCode = config ? await run(config) : 1;
