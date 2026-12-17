# vercel-env

functn · vercel-env-uploader. Syncs the environment variables of a Vercel
project with templates whose values come from 1Password.

Projects get a copy in `scripts/vercel-env/` from the `functn` plugin's setup
skill and newer versions through its upgrade skill (see the repository's
README). A project may change its copy, but its tests run here, so propose the change
upstream soon; `/functn:upgrade status` lists local changes. The rules for the templates and the 1Password item are in
`conventions/env-and-secrets.md`.

## What it does

```
bun run env:vercel                 # banner and help
bun run env:vercel all             # dry run: what would change (keys only)
bun run env:vercel all push        # write to Vercel (asks first)
bun run env:vercel preview push    # one target only
bun run env:vercel all pull        # local files .env.vercel.<target>
```

- Targets: `production`, `preview`, or `all`. `development` is never synced.
- Templates: `vercel.tpl` (every target) and `vercel.<target>.tpl` (overrides
  and additions), read relative to the working directory.
- Values: `op inject` resolves the `op://` references in the templates.
- Output: keys only, never values. Colors on a terminal, off with `NO_COLOR`.

## How it works

- One Vercel entry per variable and target.
- Entries that cover several targets, and entries no template references, are
  deleted and recreated per target.
- Entries that also cover a target the run doesn't sync are skipped and
  reported; the user fixes those in Vercel.
- `push` always asks once. A dry run never changes anything.
- Exit codes: `0` done (help and dry runs included), `1` failed or a push had
  to skip entries, `2` wrong usage.
- A push that stops part way says how far it got; running it again finishes.

## Why not `vercel env`

The Vercel CLI can already add, remove and pull variables, but one at a time
and from whatever you type. With 1Password as the source of truth that leaves
the hard parts undone: reading values from the templates, showing what differs
before anything is written, finding entries no template references, and keeping
one entry per variable and target. This tool does those and leaves the writing
to Vercel (`vercel api`); it builds on the CLI rather than replacing it.

## Layout

Pure core (no I/O, tested without fakes):

- `template.ts`: `KEY=value` lines into variables, layering.
- `plan.ts`: what has to change in Vercel (`planSync`), the write body.
- `report.ts`: the diff-style report, the confirmation, the interruption text.
- `cli.ts`: arguments, help, banner, dry-run notice.
- `dotenv.ts`: the local file `pull` writes.
- `decode.ts`, `schema.ts`: tiny zero-dependency decoders for Vercel's answers.
- `style.ts`: ANSI colors and boxes.
- `config.ts`: which project (from `vercel link` or the environment).

I/O (thin, not unit-tested):

- `op.ts`: 1Password (`op inject`), one call per template, one after another.
- `vercel-api.ts`: the Vercel CLI (`vercel api`) or a token (`VERCEL_TOKEN`).
- `files.ts`: which templates exist, help text, secret files, link files.

Wiring:

- `run.ts`: what each command does; all I/O comes in as `Deps`, so it is tested
  with fakes. Returns the exit code, never exits.
- `index.ts`: builds the config and the dependencies, calls `main`.

Tests sit next to the code (`*.test.ts`, with `fixtures.ts`) and run here with
`bun test`; they aren't copied into projects. A project tests its own templates
in `scripts/vercel-templates.test.ts`.

## Conventions it assumes

- Values live in a 1Password item; templates only hold `op://` references.
- The project is the one `vercel link` made (`.vercel/project.json` or
  `.vercel/repo.json`), or `VERCEL_PROJECT` and `VERCEL_TEAM_ID`.
- Template names (`vercel.tpl`, `vercel.<target>.tpl`) are fixed in
  `resolveConfig`.
- Non-`NEXT_PUBLIC_` variables are written as sensitive.
- The local file is not this tool's job: `bun run env:pull` (`op inject` of
  `.env.tpl`) writes `.env.local`. Its `pull` command means "what Vercel would
  get", not "the local file".

## Decisions

- Claude runs dry runs only. `pull` writes plaintext secrets for a person to
  look at, and only a person runs `push`, because a push deletes entries. `push` always asks first, and `env-and-secrets.md` forbids
  agents to run it (piping a `y` into it would get past the question).
- Needs Bun (`Bun.spawn`, `prompt`, top-level await), which every project has.
  Only `op.ts`, `vercel-api.ts` and `index.ts` are Bun-specific.
- Template names and the target list are fixed. Make them settings only when a
  project needs it.

## Known gaps

- Only `production` and `preview`; Vercel custom environments aren't supported.
  An entry for `preview` plus a custom environment would be recreated without
  the custom environment.
- `Object.groupBy` needs Node 21 or later (or Bun).
- `op inject` also resolves `op://` inside comments, so a template comment must
  not contain one.
- A value with a line break isn't supported (templates are read by line).
- The app's own env schema isn't consulted, so a typo in an optional key isn't
  caught before it is written.
- Every non-`NEXT_PUBLIC_` variable is sensitive, including IDs and URLs; the
  Vercel dashboard shows those as empty.
