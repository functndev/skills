---
name: setup
description: Sets up a new functn project (Next.js + Sanity + Tailwind on Vercel) from the official installers plus our conventions and their reference code from functndev/skills, and records which commit it was set up from. Use when the user asks to set up, start, scaffold or bootstrap a new project.
disable-model-invocation: true
---

# Set up a project

Work the way an experienced developer sets up a project by hand. Install everything with its official installer, following its current docs. Wherever our conventions make a decision, the convention wins. Never copy code from another functn project. The conventions, their reference code and the official docs are the only sources.

Everything comes from `functndev/skills`:

- `conventions/` become `.claude/rules/`.
- Each convention's reference code in `conventions/<topic>/` goes into the project at the same path.
- `procedures/` become `.claude/skills/`.
- `scripts/` are copied to the project's `scripts/`.

This skill only gives the order of work. What to build comes from those files, so don't restate or second-guess them here.

Don't commit; the user commits.

## How to run it

- **Progress:** before step 2, create a task list with one task per step below. Mark each task done as you go. Between steps, tell the user one line about what was done, not a log. The summary in step 1 and the final report in step 10 are full lists, not one line.
- **Delegate:** steps 3 to 8 and the checks in step 10 each go to a subagent, one at a time; parallel subagents would edit the same files.
  - Give each one the project path, the answers from step 1, the step's text from this skill, and the rule files it must read first.
  - Ask it to return at most ten lines: what it did, and every decision the rules didn't cover.
  - Subagents can't ask the user. Ask any question in the main session, then pass the answer on.
- **Main session:** steps 1 and 2, every question, every approval, step 9 and the final report stay here.
- **Secrets:** tell every subagent the "Agents" rules of `env-and-secrets.md`. You create the Sanity project and the 1Password item without any secret in them (step 2); the user creates the Sanity token in sanity.io/manage and puts it and the other secrets into the item. `sanity init` and the Sanity MCP can return API tokens into the session; never use them to create the project.
- **Sources:** tell every subagent to copy only from `conventions/` and official docs, never from another project on this machine.

## 1. Check the tools and ask the questions

Check that these work, and stop with instructions if one doesn't: `git`, `bun`, `gh auth status`, `op --version`. The Vercel CLI is only needed for the hand-over at the end.

Then collect the answers below. Start with a short overview of everything you'll need, so the user can get it ready. Then ask one question at a time: one question per AskUserQuestion call, never several in one dialog. The dialog always adds its own free-text option, so never add one that means "other" or "type it yourself": choosing it doesn't open a text field. Each item below is its own question; never merge two items into one question's options. A dialog needs at least two real options. An item marked "not asked" isn't a question: show its default in the summary, where the user can change it. An item that is free text by nature (the site description, an existing Sanity project's ID) is still asked: offer a drafted suggestion or a "later" option, and the user types the real answer into the free-text field. Never move a question into the summary instead of asking it. `core.md` isn't in the project yet, so this rule is stated here as well.

- **Project name:** in kebab-case, and valid as a package name (no leading `_` or `.`). It becomes the package name and the 1Password item name. If the current directory is empty, offer its name as the default, converted to a valid name if needed. Otherwise, the project goes in a new subfolder with this name.
- **Client:** the client's name, the first part of the 1Password item `<client> - <project>`. Offer two options: a suggested name derived from the project name (recommended), and "Look up existing clients in 1Password". Any other name goes into the dialog's own free-text field. Only with the lookup: list the titles in the vault (`op item list --vault "<vault>" --format json`, keep only `title`; never `op item get` or `op read`), take the part before `-`, and ask again with the closest matches.
- **Locales** and the default locale. Offer `de` (default), `en` as the first, recommended option.
- **Sanity:** a new project, an existing project ID and dataset, or no Sanity.
  - For a new project, ask for the organisation: functn (the default; such projects may move to the client later) or the client's own organisation. You create the project in step 2. List the organisations with `bunx sanity organizations list` (names and IDs only, nothing secret) and offer the closest matches; if the CLI isn't logged in, ask the user to run `! bunx sanity login` first.
  - For an existing project, ask for its ID and dataset.
  - Datasets are private.
  - Without Sanity, say that most of our conventions assume it, so the result will be close to a bare Next.js app.
- **Figma:** the file with the design foundations (colours, text styles, breakpoints), if there is one yet.
- **Icon library:** Remix Icon (recommended; TaylorUI uses it, so its components need no icon swap), Lucide or Phosphor. Don't offer to decide later: the lint rule that blocks other icon packages needs the choice.
- **1Password vault** for the project's item: not asked; `Clients Dev - L6`.
- **Editor guide** (with Sanity; opt-in, default no): should agents keep a client editor guide in Productive up to date? If yes, its link, or none yet.
- **Stage branch:** yes or no (the default). Some projects deploy a test environment from `stage`, between `develop` and `main`.
- **Public website:** yes (the default) or no, e.g. an internal tool or an app behind a login.
- **What the site is about,** in one or two sentences, for `CLAUDE.md` and the AI Assist context. Offer a drafted sentence from the project and client name (recommended) and "Leave it as a TODO".

Don't ask which conventions apply; derive the topics from the answers:

- Always: `core`, `components`, `styling`, `i18n`, `env-and-secrets`, `images`.
- With Sanity: `sanity-schemas`, `sanity-groq`, `sanity-data-fetching`, `sanity-ai-assist`, `links-and-pages`.
- Editor guide wanted: `editor-guide`.
- Public website, with Sanity: `seo-metadata`, `structured-data`.

Then write the summary as a list, one line per item: every answer above (including the defaults that weren't asked), the resulting topics, and anything the user should know before installing (e.g. a local checkout with uncommitted changes). This list is exempt from the one-line progress updates. Before the last line, say what you'll create first (the Sanity project, the 1Password item `<client> - <project>` with its non-secret values) and that the user only adds the secrets to it afterwards.

Don't use a dialog for the go-ahead: while a dialog is open, the text before it shows condensed. Write the list as a normal message whose last line asks the user to reply "go" or with what to change, and end your turn. Install nothing before the go-ahead. The user can change any answer or add or remove a topic there.

## 2. Create the Sanity project and the 1Password item

Do this in the main session, right after the go-ahead, so the user can add the secrets while you install.

**Sanity project** (new project only). Run the CLI without `--bun`; Bun's runtime crashes it after the project is created:

```bash
bunx sanity@<tested major> projects create "<project>" --organization <org id> --dataset production --dataset-visibility private --json
```

It prints only the project's name and ID, and creates no API token. If it fails, don't retry blindly: a project may already exist (`bunx sanity projects list`); ask the user.

**1Password item** in `Clients Dev - L6`. Check first that no item with the title `<client> - <project>` exists (`op item list --vault "<vault>" --format json`, keep only `title`; 1Password allows duplicate titles). If one exists, use it, and ask the user to check its fields against the command below. Otherwise create it as a Secure Note, with one field per variable in the reference `.env.tpl`, in the section its reference names:

```bash
op item create --category "Secure Note" --vault "<vault>" --title "<client> - <project>" \
  'shared.NEXT_PUBLIC_SANITY_PROJECT_ID[text]=<project id>' \
  'shared.NEXT_PUBLIC_SANITY_DATASET[text]=<dataset>' \
  'shared.NEXT_PUBLIC_SANITY_API_VERSION[text]=<today, YYYY-MM-DD>' \
  'shared.SANITY_API_TOKEN[concealed]=' \
  'shared.SANITY_REVALIDATE_SECRET[concealed]=' \
  --format json | jq '{id, title}'
```

For an existing Sanity project, use its ID and dataset. Put only values that aren't secret on the command line, because arguments land in the shell history; every secret field starts empty. Keep the output to the item's ID and title. Without Sanity, create the item only if the template still has variables.

Get the item's private link with `op item get <item id> --vault "<vault>" --share-link`; it prints only the link, which opens for people with access to the vault (never use `op item share`, which makes a link for anyone). Then tell the user, in one short message, with both links, which fields to fill and where each value comes from: the Viewer token from the project's API settings (`https://www.sanity.io/manage/project/<project id>/api`, under Tokens), and the revalidate secret from 1Password's own password generator. Don't wait for it; carry on with step 3.

## 3. Install the framework

Run `create-next-app` with bun, in the current directory (`.`) if it's empty, otherwise in a new folder named after the project. Pick the options our conventions assume: TypeScript, App Router, `src/`, the `@/*` alias, Tailwind, ESLint.

Do this before copying anything in, because the installer refuses folders with unknown files. If it also refuses the folder's name, scaffold in the scratchpad under the project name and move the files over. Make sure the project is a git repository (`git init` if not), so Husky can install its hooks in step 6.

## 4. Copy the rules in

```bash
git clone --quiet https://github.com/functndev/skills.git <scratchpad>/functn-skills
git -C <scratchpad>/functn-skills rev-parse HEAD
```

If the user names a local checkout of `functndev/skills` instead, copy from there. If that checkout has uncommitted changes, warn that the recorded commit won't match what you copy.

- Copy `conventions/core.md` and every chosen topic's `.md` file to `.claude/rules/`. Don't copy the topic folders; their code goes into the project in step 8. For each topic you left out, delete its line from the index in `core.md`.
- Copy every folder in `procedures/` to `.claude/skills/`.
- Copy every folder in `scripts/` to the project's `scripts/`, without its tests (`*.test.ts`, `fixtures.ts`); those run in `functndev/skills`.
- Write `.claude/functn.json`. The upgrade skill reads it, so keep it exact:

```json
{
  "repo": "functndev/skills",
  "commit": "<full sha from rev-parse>",
  "conventions": ["core", "components", "…"],
  "procedures": ["new-section-type", "…"],
  "scripts": ["vercel-env"],
  "exceptions": []
}
```

From now on, the rules load whenever you touch matching files. Before each of the steps below, read the rule files it names, plus anything they list under `Depends on:`.

## 5. Install the libraries

Install each library with its official installer or guide. Match it to the rules: Sanity with `next-sanity` (`sanity-*.md`), next-intl (`i18n.md`), t3-env (`env-and-secrets.md`), and the icon library (`styling.md`).

Then compare the installed major versions with the "Tested versions" table in the `functndev/skills` README (in the clone from step 4). If one is newer, tell the user that the reference code hasn't been checked with it yet, and ask whether to install the tested major version instead or to go on and report what breaks.

Where a guide's default conflicts with a rule (file locations, routing, data fetching, a Next.js config flag), follow the rule and keep the change minimal.

## 6. Tooling

Copy the reference code of `core` (`conventions/core/`: ESLint, Prettier, lint-staged, Husky, `bunfig.toml`) to the project root, dotfiles included (`cp -R conventions/core/. <project>/`), merging with what the installer created. Set `BREAKPOINTS` and `ICON_PACKAGE` in `eslint.config.mjs` from the answers in step 1. If there's no Figma file yet, keep the default breakpoints and list them as a TODO in `CLAUDE.md`. Add the package scripts and `devEngines` that `core.md`'s `## Code` lists, install the dev dependencies the copied config imports, and run `bunx husky` once.

Then check every other copied topic's "Enforced by" for anything the copied config doesn't cover yet, and add it.

## 7. Environment and secrets

Follow `env-and-secrets.md` and copy its reference code (see step 8 for how). Point the references into the item `<client> - <project>` in the chosen vault. Then add:

- the package scripts `"env:pull": "op inject -i .env.tpl -o .env.local --force"` and `"env:vercel": "bun scripts/vercel-env/index.ts"`
- `docs/environment-variables.md`, with a row per variable
- the `.gitignore` lines
- the permission rules from the convention's "Enforced by", in `.claude/settings.json`

In the same `.claude/settings.json`, add the functn marketplace and plugin. Teammates are then offered the plugin when they trust the project:

```json
{
  "extraKnownMarketplaces": {
    "functndev": {
      "source": { "source": "github", "repo": "functndev/skills" }
    }
  },
  "enabledPlugins": { "functn@functndev": true }
}
```

Never see the item's values; the user fills in the secrets during setup (step 2). Try `bun run env:pull` here; it prints no values. If a secret is still empty, don't wait: carry on, and try again before the checks in step 10. If it's still missing then, say in the final report that the pages couldn't be checked against real data.

## 8. Apply the reference code, then build what's missing

Go through the chosen topics in `Depends on:` order:

1. Copy the topic's reference code (`core` was already copied in step 6): everything in `conventions/<topic>/`, dotfiles included (`cp -R conventions/<topic>/. <project>/`, never `*`), goes to the same path in the project, e.g. `conventions/images/src/lib/media/sanity-image.ts` to `src/lib/media/sanity-image.ts`. The topic's `## Code` section says what to adapt. If an installer already created the file (`next.config.ts`, the root layout), merge: keep the installer's settings unless a rule says otherwise, and add ours.
2. Fill in every `// Per project:` placeholder from the answers in step 1, and remove the comment once it's filled. If you have no answer, leave it in place and list it for `CLAUDE.md`.
3. Install the packages the copied code imports that aren't installed yet, plus the peer dependencies bun reports (Sanity needs `styled-components`). Install a few packages per `bun add`; bun 1.3 can hang on large batches.

Without Sanity, skip every reference file that imports from `sanity`, `next-sanity` or `@/sanity/` (e.g. `SanityImage`, `src/sanity/i18n.ts`), and anything that only they use.

Then create everything the rules name that no reference file provides. Build each to fit its rule, using the official docs for the API, and keep it to what the rules need; no extras "for later".

**Starting content** (with Sanity): publish an empty `homePage` and `settings` document, with `_id` equal to the type name and no content beyond `internalName` where the schema has one. Write them to an NDJSON file and run `bunx sanity documents create <file> --missing` (it uses the CLI login, so no token is involved, and skips documents that already exist); `--id` would open an editor. They're created published, not as drafts. The home page then renders instead of the 404 it shows without a document, and editors find both singletons ready in the Studio. Don't add fallback content to the code instead.

**Design foundations:** if there is a Figma file, read its variables and text styles (Figma MCP `get_variable_defs`). Turn them into the palette, text styles and breakpoints the way `styling.md` describes, with one breakpoint per Figma frame. Without a Figma file, add a minimal placeholder palette and text styles, and mark them as TODO in `CLAUDE.md`.

## 9. Write CLAUDE.md

Fill in [`templates/CLAUDE.md`](templates/CLAUDE.md) from this skill's folder with what you know, and write it to the project root. If the installer didn't create an `AGENTS.md`, create an empty one; `next dev` fills in its block there instead of in `CLAUDE.md`. Leave slots you can't fill as `TODO`, rather than guessing. Project facts go here, never into `.claude/rules/`.

## 10. Verify and hand over

If `.env.local` doesn't exist yet, run `bun run env:pull` once more (the user may have filled in the secrets meanwhile). Then run `bun run format`, `bun run lint`, `bun run types:check`, `bun test` and `bun run build`, and fix everything they report. Then check:

- Every path, helper and component named in `.claude/rules/` and `.claude/skills/` exists. Grep each backticked name. Anything left over is either missing work or a rule that doesn't apply to this project; ask which.
- No `// Per project:` placeholder is left, except the ones listed as TODOs in `CLAUDE.md`.
- The dev server renders the home page in every locale. Use a free port, not necessarily 3000.
- The ESLint rules from "Enforced by" actually fire. Add a deliberate violation for each, run lint, then remove the violations.

Finish with a short report:

- What was set up, and the recorded commit.
- Every decision the rules and reference code didn't cover, collected from the subagents. These are candidates for changes in `functndev/skills`.
- What the user still has to do:
  - Fill in any secret still empty in the 1Password item `<client> - <project>`: name the fields, with the item's link.
  - Create the GitHub repository with `develop` (default) and `main`, plus `stage` if chosen. Apply the org's branch rules with functn-it's script (`git/branch-rules/apply.ts --repos <repo> --apply`, see its `git/branches.md`). The script doesn't know `stage` yet, so protect it by hand like `main` (no deletion, no force-push).
  - Create the Vercel project with `main` as the production branch, turn on Deployment Protection, and run `vercel link`. Check with `bun run env:vercel all`, then push themselves with `bun run env:vercel all push`.
  - Add the Sanity webhook for the revalidate route, configured as `sanity-data-fetching.md` describes.
  - Add CORS origins for the Studio.
  - Run `bun run sanity:schema:deploy`.
  - Fill in the TODOs in `CLAUDE.md`.
