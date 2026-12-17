---
paths:
  - '.env.tpl'
  - 'vercel*.tpl'
  - '.env.development.local.example'
  - 'src/env.ts'
  - 'src/public-env.ts'
  - 'src/lib/util/required-in-production.ts'
  - 'scripts/vercel-templates.test.ts'
  - 'docs/environment-variables.md'
  - 'scripts/vercel-env/**'
---

# Environment variables and secrets

Depends on: core

## Rules

### 1Password

- 1Password is the source of truth. Values flow out of it, to `.env.local` and to Vercel, never back in. A value that exists only in a dashboard or in someone's local file will get lost.
- One item per project in the `Clients Dev` vault, named `<client> - <project>` (e.g. `acme - shop`, `acme - erp-api`), with one field per variable, labelled with the exact variable name. A client with a single website still gets both parts, so a second project needs no renaming. Don't use `·` or other punctuation as the separator: `op://` references reject it. The item holds the project's technical secrets; CMS and other logins live in the `Clients` vault.
- Sections say what a value is meant for: `shared` (any environment), `dev` (local development), `prod` (production), and `preview` only if previews need values of their own. They're labels, not wiring: the templates decide what each environment gets, and any template may read any section.
- A value that needs more access than the project's item lives in another item, and only a `vercel*.tpl` references it, never `.env.tpl`. Otherwise `env:pull` fails for everyone without access.
- What each variable is for, whether it expires and how to rotate it goes in `docs/environment-variables.md`. The item's note points there.

### Templates

- Templates are committed and hold only `op://<vault>/<item>/<section>/<KEY>` references, unquoted. They're the only files that name a vault, item or field: READMEs, scripts and docs name the variable and run through the template (`op run --env-file=.env.tpl -- <command>`), so a renamed item means fixing one file. Never put an `op://` reference in a comment, because `op inject` resolves those too.
- `.env.tpl` is local development: `bun run env:pull` writes `.env.local` from it.
- `vercel.tpl` is every Vercel environment (production and preview). `vercel.production.tpl` and `vercel.preview.tpl` override it key by key and add keys. Vercel's `development` environment isn't used.
- If production must not run on a default every developer knows (a signing secret, bot-protection test keys), `vercel.production.tpl` overrides it, and `scripts/vercel-templates.test.ts` checks that the override is there.
- Values that differ per developer (your own email address for notifications) don't go in 1Password. They go in `.env.development.local`, copied from the committed `.env.development.local.example`.

### `src/env.ts` and `src/public-env.ts`

- Declare every variable the app reads in `src/env.ts`. Vercel settings the app doesn't read (`VERCEL_PREVIEW_FEEDBACK_ENABLED`) stay out of it.
- Server code reads `env` from `@/env`. Client code (and modules client components import) reads `publicEnv` from `@/public-env`, because `@/env` would ship Zod to the browser. A `NEXT_PUBLIC_` variable that client code needs is declared in `src/env.ts` and added to `publicEnv`.
- Settings of features that only production runs (crons, queues) use `requiredInProduction()` from `src/lib/util/required-in-production.ts`. The production deploy fails without a real value; elsewhere the feature answers "not configured". Don't add dummy values for other environments.

### Changing values

- Every credential does only what its caller needs: read-only where the caller only reads (the Sanity token is a Viewer), and one credential per caller, so revoking one breaks only that caller.
- Change a value in 1Password first, and check the new value against where the data actually lands (the dataset, the mail server, the bucket), not only that it authenticates. Then run `bun run env:pull` locally and `bun run env:vercel all push` for Vercel, and redeploy if a `NEXT_PUBLIC_` value changed. Tell the team to re-run `env:pull`.
- Never set a value only in a dashboard, and never use `vercel env pull` for app variables. The one exception is the platform's short-lived `VERCEL_OIDC_TOKEN`, pulled into a separate file.
- `scripts/vercel-env/` is a copy of the script in `functndev/skills`, where its tests run. Make improvements there (or propose a local change upstream soon); `/functn:upgrade status` lists local changes.

### Agents

- Never read, print or ask for secret values. A value printed in a session counts as leaked and has to be rotated; tell the user if it happens. Don't open `.env.local`, `.env.development.local` or `.env.vercel.*`, don't run `op` directly (`op inject` without an output file prints every secret), and don't run `vercel env pull`. The one exception is the setup skill, before the project's deny rules exist: it lists item titles (`op item list`, titles only) and creates the project's item with only its non-secret values, leaving every secret field empty for the user, and prints the item's private link (`op item get <id> --share-link`).
- You may run `bun run env:pull` and `bun run env:vercel <target>` (a dry run, keys only). `env:vercel … pull` writes plaintext secrets for a person to inspect, and `push` changes Vercel: never run either, never answer `push`'s question, and give the user the command instead.
- To add a variable:
  - declare it in `src/env.ts`
  - add its reference to `.env.tpl` and to the Vercel template where it belongs
  - add its row to `docs/environment-variables.md`

  Then tell the user which field to create in which section, and to run `env:pull` and `env:vercel all push`.

## Example

```sh
# .env.tpl
SANITY_API_TOKEN=op://Clients Dev - L6/acme - shop/shared/SANITY_API_TOKEN
TURNSTILE_SECRET_KEY=op://Clients Dev - L6/acme - shop/shared/TURNSTILE_SECRET_KEY

# vercel.production.tpl: production must not run on the shared test keys
TURNSTILE_SECRET_KEY=op://Clients Dev - L6/acme - shop/prod/TURNSTILE_SECRET_KEY
```

## Why

- **One item per project:** a shared value exists once, so rotating it means one edit. The trade-off: anyone who can run `env:pull` can also read the `prod` fields.
- **Sections as labels:** a local run sometimes needs a production value (an email API token), and wiring by section would forbid that.
- **Vercel templates in git:** what each environment gets is reviewed in PRs, and `env:vercel` shows the difference before it writes.
- **Overrides plus a test:** a missing production override would otherwise silently run production on a value every developer knows.

## Enforced by

- `.gitignore`: `.env*`, with `!.env.tpl` and `!.env.development.local.example`.
- t3-env fails the build when a variable is missing or invalid, and `requiredInProduction()` does the same for production only.
- `scripts/vercel-templates.test.ts`: no duplicate keys, and the overrides production depends on are present.
- `env:vercel push` always asks before it changes anything.
- `.claude/settings.json` denies (tested with Claude Code 2.1):
  - `Read(./.env)`, `Read(./.env.local)`, `Read(./.env.development.local)`, `Read(./.env.vercel.*)`. These also block shell commands that name the file, such as `cat` or `grep`.
  - `Bash(op:*)`, `Bash(vercel env pull:*)`, `Bash(npx vercel env pull:*)`, `Bash(bunx vercel env pull:*)`.
  - `Bash(bun run env:vercel * pull)`, `Bash(bun run env:vercel * push)`, `Bash(bun scripts/vercel-env/index.ts * pull)`, `Bash(bun scripts/vercel-env/index.ts * push)`. These also catch them in pipes and `&&` chains.
  - Not blocked: code that reads a file itself (`bun -e "…readFileSync('.env.local')…"`). The rules under "Agents" cover that.

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/env.ts`: t3-env skeleton with the Sanity variables (`NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `NEXT_PUBLIC_SANITY_API_VERSION`, `SANITY_API_TOKEN`), `SANITY_REVALIDATE_SECRET`, `NODE_ENV` and `VERCEL_ENV`. Add the project's variables.
- `src/public-env.ts`: `publicEnv` and `isDevelopment` for client code, without Zod.
- `src/lib/util/required-in-production.ts`: `requiredInProduction()`.
- `.env.tpl`, `vercel.tpl`, `vercel.production.tpl`: template skeletons. Replace `<vault>` and `<project>`.
- `scripts/vercel-templates.test.ts`: no duplicate keys per template, and the production overrides are present. Fill `PRODUCTION_OVERRIDES`.
