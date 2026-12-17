# Skills

functn's shared conventions and AI tooling for our projects (Next.js + Sanity + Tailwind, deployed on Vercel, built mostly with Claude Code). It holds the conventions new projects are set up with, and the skills we use to set up, upgrade, build and check those projects.

**Goal:** every project starts from the same decisions and the same base code, set up in one guided session instead of copying the last project, and stays upgradeable as our conventions improve. Agents and people work from the same written rules, so what Claude builds matches what we'd build by hand. And projects keep Sanity API usage and Vercel costs low by default, which has been our biggest operational pain point.

> **Status:** the structure below is in place, and `/functn:setup` has produced a working project in three trial runs; the third is checking the latest fixes. Nothing has been used on a real project yet, and the conventions still need a team review. What's done, what's next and what's open: [docs/roadmap.md](docs/roadmap.md).

**Terms.** A _convention_ is one topic in `conventions/`: a rule file plus reference code. In a project, the rule file lives in `.claude/rules/` (where Claude Code loads it, so we also call it a rule file there) and the code in `src/`. A _procedure_ is a project skill in `procedures/`, copied to `.claude/skills/` and owned by the project; a _plugin skill_ lives in `plugins/functn/skills/`, is installed per developer, always current, and is called as `/functn:<name>`. A _script_ is a command-line program in `scripts/`, copied to the project's `scripts/`.

## How this works

These are the decisions behind the repo's structure. Change them deliberately, and update this section when you do.

### 1. Projects own a copy of the conventions

At setup, a project gets a copy of our conventions (rule files and reference code), procedures and scripts (see [Layout](#6-layout-and-related-repos)) and records the commit of this repo it was set up from. From then on, the project owns those files and may change any of them.

- Improvements often start in a real project. Every local change to a copy is one of two things: an improvement meant for every project, which goes upstream as a PR here (the planned `propose` skill), or a deliberate deviation of this project, recorded with its reason under `exceptions` in `.claude/functn.json`.
- Once an improvement is merged here and the project upgrades, its copy matches upstream again. `/functn:upgrade status` shows, without changing anything, what a project has changed locally, what changed upstream since its commit, and which local changes are neither upstream nor recorded as exceptions.

- A project's agent follows that project's conventions as they were built, not whatever this repo says today. Consistency inside a codebase beats being current.
- Upgrades are deliberate: the upgrade skill compares the project's recorded commit with the current one and proposes the changes, both code and rules. Projects that keep shipping features should upgrade regularly; projects in maintenance mode don't have to.
- Security fixes also go out through a skill. For serious issues we coordinate the rollout internally; nothing syncs automatically.
- Plugin skills are the exception: they're installed per developer and always current.

### 2. No starter app: official installers plus our conventions and their reference code

Setup works the way an experienced developer would set up a project by hand: install the framework and libraries with their official installers and docs, and apply our conventions wherever we've made a decision (routing, i18n, Tailwind setup, data fetching, …). Where a decision is a lot of code (the base content model, AI Assist, image delivery), the convention comes with reference files to copy, so every project starts from the same code instead of a fresh rebuild.

- Versions are always current, and we only maintain what's actually ours.
- Reference code is a starting point the project adopts and then owns, not a copy kept in sync. It isn't a runnable app on its own; it's the code of individual conventions.
- A convention exists only where we choose between options or deviate from the official default. Never restate the official docs.
- The same convention files guide setup, everyday work and review.
- Setup ends with a verification step (build, lint and types pass, plus each topic's checklist), so setups that differ in detail are still correct.

**Convention format.** One file per topic. Only the rules are required:

```markdown
---
paths:
  - 'src/**/*.tsx'
---

# i18n

Depends on: routing, sanity

## Rules

## Example

## Why

## Alternatives

## Enforced by

## Code
```

- `paths:` sets when the rule loads (see 3.). Leave it out only for `core.md`.
- **Rules** (required): one imperative bullet per rule.
- **Example**: our pattern only, kept short. The official docs win on API details.
- **Why**: only if it's not obvious or it departs from the default.
- **Alternatives**: only for real choices people will revisit (bun vs. pnpm, next-intl vs. other i18n libraries).
- **Enforced by**: the lint rule or CI check, if any.
- **Code**: reference files in `conventions/<topic>/`, at the path they take in a project (`conventions/images/src/lib/media/sanity-image.ts` goes to `src/lib/media/sanity-image.ts`, `conventions/sanity-groq/sanity.cli.ts` to the project root). Places to adapt are marked `// Per project:`. The section starts with the same intro line everywhere (it has to read correctly in a project, where there is no `conventions/` folder) and lists each file in one line with what it is and what to adapt. Long code goes here, not into the rule file, because the rule file is loaded into the agent's context.

Agents need the rules and the examples. People need "Why" and "Alternatives" when deciding whether a rule still holds. When a rule gets questioned, write its reason down.

### 3. How rules reach the agent

We assume everyone uses Claude Code, so projects use `CLAUDE.md` and `.claude/rules/` directly, with no `AGENTS.md` of our own. Next.js writes its own block of agent instructions into `AGENTS.md` (or into `CLAUDE.md` if there's no `AGENTS.md`), so projects leave that file to Next and import it at the top of `CLAUDE.md`. We can add support for other agents later if it's needed.

| Kind                                           | Where in a project                        | When it loads                              |
| ---------------------------------------------- | ----------------------------------------- | ------------------------------------------ |
| Core rules (apply to every task)               | `.claude/rules/core.md`, no `paths:`      | At session start                           |
| Topic conventions                              | `.claude/rules/<topic>.md`, with `paths:` | When Claude reads or edits a matching file |
| Procedures (multi-step how-tos)                | `.claude/skills/<name>/`                  | When the task calls for them               |
| Project facts (Sanity project, palette, links) | The project's own `CLAUDE.md`             | At session start                           |

`core.md` includes an index with one line per topic, phrased as a trigger ("Before planning or changing anything in Sanity schemas, read `.claude/rules/sanity-schemas.md`"). This covers planning, which happens before any matching file is touched. The index ships with the rule files, so the two always match. Keep `CLAUDE.md` and `core.md` short; the docs recommend under 200 lines each.

### 4. Distribution

| What                                             | Behaviour                                    | Mechanism                                                                   |
| ------------------------------------------------ | -------------------------------------------- | --------------------------------------------------------------------------- |
| Conventions, procedures and scripts              | Copied at setup, upgraded deliberately       | The setup and upgrade skills fetch them from this repo at a specific commit |
| Plugin skills (setup, upgrade, audits, builders) | Always current, installed once per developer | Claude Code plugins from this repo's marketplace                            |

Plugin skills are always current, but a project's rules are pinned to its setup commit. So plugin skills **read and follow the project's rules** and never restate them; anything that encodes a project's structure is a procedure and gets copied. Plugins can't ship rules or `CLAUDE.md` content, so this split matches what plugins can do.

Adding a page section shows the split:

| Step                                                         | Owner                                                                                                                                 |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Analyse the Figma design, agree the field plan, seed content | `sanity-section-datamodel-from-figma` (plugin skill)                                                                                  |
| Where the files go, registration, partial, TypeGen           | `new-section-type` (procedure, in the project)                                                                                        |
| A known section's UI and data model (accordion, cards, …)    | TaylorUI: its section templates and the `taylorui-component` skill, which move to the TaylorUI repo together with `section-accordion` |

TaylorUI's Sanity parts use our conventions (`mediaImage`, `LINK_REFERENCES`, localised fields). When a `CHANGES.md` entry affects them, it says so, so TaylorUI follows.

### 5. Governance

**Maintainer:** Sebastian Rumpl (GitHub `serum`). **Backups:** Christoph Peter (Chrillo) and Dan Bahrami. The maintainer reviews PRs here, keeps the reference code working with new releases (see the tested versions below), and makes sure security fixes reach the projects.

Through internal alignment and our usual GitHub practices (PRs, reviews). Every PR that changes what projects get adds an entry to [`CHANGES.md`](CHANGES.md): what changed for projects, whether existing code has to change, and whether it's a security fix. Upgrades read those entries.

### 6. Layout and related repos

```
.claude-plugin/marketplace.json   lists the functn, functn-a11y and taylorui plugins
plugins/functn/                   the plugin: skills installed per developer, always current
  .claude-plugin/plugin.json
  skills/                         setup, upgrade, propose, security-review, section builders, …
  hooks/                          e.g. format/lint after edits
conventions/                       copied to <project>/.claude/rules/
  core.md                         always loaded; includes the topic index
  <topic>.md                      path-scoped
  <topic>/…                       reference code, copied into the project at the same path at setup
procedures/                       copied to <project>/.claude/skills/
scripts/                          copied to <project>/scripts/ (without their tests, which run here)
```

Each top-level folder corresponds to one way content reaches a project, so where a file lives tells you how it's distributed.

| Repo                                                    | Role                                                                                                                                 |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [functn-a11y](https://github.com/functndev/functn-a11y) | Separate a11y knowledge base, distributed as a plugin through this marketplace. Harvesting stays a maintainer task run from a clone. |
| [taylorui](https://github.com/functndev/taylorui)       | Our a11y-approved component library. The skill for using it moves there, so it changes in the same PR as the library.                |
| [.github](https://github.com/functndev/.github)         | Org-wide PR template.                                                                                                                |
| sanity-check, nextjs-starter                            | To be archived once the setup skill works.                                                                                           |

## Installing

Once per developer, in Claude Code. The repo is private, so git needs access to GitHub (e.g. `gh auth login` and then `gh auth setup-git`).

```
/plugin marketplace add functndev/skills
/plugin install functn@functndev
```

Updates: run `/plugin marketplace update functndev`, or turn on auto-update for the `functndev` marketplace in `/plugin` → Marketplaces. The plugin has no version number, so every commit to `main` is a new version.

Plugin skills are namespaced, e.g. `/functn:taylorui-component`. Claude also picks them up on its own when a task matches.

## Skills

Available means it's in the plugin; the rest is the plan. Details and order in the [roadmap](docs/roadmap.md).

| Skill                                                                                              | Status               | What it does                                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`setup`](plugins/functn/skills/setup)                                                             | Being tested         | Sets up a new project from the official installers plus our conventions and their reference code, and records the commit it was set up from in `.claude/functn.json`. Run it explicitly: `/functn:setup`.                                                                                      |
| [`upgrade`](plugins/functn/skills/upgrade)                                                         | Written, untested    | Merges newer conventions, procedures and scripts into a project, keeping its own edits, then plans the code changes the new rules require. Also adopts projects set up before this repo existed. `/functn:upgrade status` only reports how the project and upstream differ. Run it explicitly. |
| [`sanity-section-datamodel-from-figma`](plugins/functn/skills/sanity-section-datamodel-from-figma) | Available            | Sets up the Sanity data model (schema, GROQ partials, Studio registration, typegen) for a new page section from a Figma design, and optionally seeds example content.                                                                                                                          |
| [`section-accordion`](plugins/functn/skills/section-accordion)                                     | Available, to move   | Builds an accordion page section end to end, Sanity data model and TaylorUI-backed UI, on top of the skill above and `taylorui-component`. Moves to TaylorUI, where its field plan joins the accordion section template.                                                                       |
| [`taylorui-component`](plugins/functn/skills/taylorui-component)                                   | Available, to move   | Pulls a component or page-section template from TaylorUI into a project and adapts it. Moves to the TaylorUI repo, so it changes with the library.                                                                                                                                             |
| `check`                                                                                            | Planned              | Reviews a change or a whole project against the project's rules and for the bugs and security issues AI-written code tends to have, and fixes what's clear.                                                                                                                                    |
| `propose`                                                                                          | Planned              | Turns a project's local change to its conventions, reference code or scripts into a PR here, so improvements flow back upstream; `upgrade status` lists the candidates.                                                                                                                        |
| functn-a11y (`a11y-audit`, `a11y-fix`)                                                             | Exists, to list here | Accessibility audit and fixes from our knowledge base. Lives in its own repo; gets listed in this marketplace as a plugin.                                                                                                                                                                     |
| `design-tokens`                                                                                    | Idea                 | Turns a Figma file's variables and text styles into the palette, text styles and breakpoints, with names aligned to TaylorUI. Today it's a step inside `setup`.                                                                                                                                |
| `handover`                                                                                         | Idea                 | Builds a page or section from a designer's handover HTML or an artifact prototype, using our components and tokens.                                                                                                                                                                            |
| `seed-content`                                                                                     | Idea                 | Seeds example content for sections and pages, themed on the project (replaces the starter repo's seed script).                                                                                                                                                                                 |
| `go-live`                                                                                          | Idea                 | Runs the launch checklist before a site goes live: env, webhooks, domains, SEO, a11y, error logs. (A go-live checklist app was also requested in the 2026-12-02 Dev Weekly.)                                                                                                                   |

## Tested versions

The reference code was last checked with a full setup run on 2026-12-16, with these versions. Setup warns when a newer major version gets installed.

| Package     | Version |
| ----------- | ------- |
| next        | 16.5    |
| react       | 19.3    |
| sanity      | 7.1     |
| next-sanity | 13.5    |
| next-intl   | 4.17    |
| tailwindcss | 4.3     |
| bun         | 1.3     |

After a major release of one of these, the maintainer runs a setup trial (see `docs/roadmap.md`, "Testing a change"), fixes the reference code, and updates this table.

## Conventions, procedures and scripts

[`conventions/`](conventions) holds one rule file per topic, copied into a project's `.claude/rules/`, and each topic's reference code, copied into the project at the same path. [`core.md`](conventions/core.md) is always loaded and indexes the topics; each other file loads when Claude touches matching files. [`procedures/`](procedures) holds the skills copied into a project's `.claude/skills/`. [`scripts/`](scripts) holds command-line scripts copied into a project's `scripts/` and run with `bun run`, e.g. [`vercel-env`](scripts/vercel-env), which syncs Vercel's environment variables from 1Password. Their tests run here: `bun test`.

The rules and reference code were extracted from wien-ticket-b2b (`91bf66e`), checked against the `sanity-check` and `next-starter` repos, and corrected in three setup trials. They still need a team review.

## Working on this repo

Every change here reaches all developers' skills and, through setup and upgrade, all projects, so try it before you open a PR.

**Checks** (in this repo):

```bash
bun test                       # the scripts' tests
bunx prettier --check .        # formatting (conventions/core/ is excluded on purpose)
claude plugin validate .       # marketplace and plugin manifests
```

**Try a change to the conventions or the setup skill** without pushing it:

1. **Prepare:** log the Sanity CLI in (`bunx sanity login`) and make sure you can create items in `Clients Dev - L6`. Setup creates the Sanity project (organisation functn) and the 1Password item `functn - <name>`; you then add the Viewer token and the revalidate secret to the item while it installs.
2. **Start Claude Code in a new, empty folder** with this repo's plugin: `claude --plugin-dir <path to this repo>/plugins/functn`.
3. **Run `/functn:setup`** and tell it to copy from your local checkout instead of cloning. It warns that the recorded commit won't match your uncommitted changes; that's expected.
4. **Read the final report:** every decision the conventions didn't cover is a candidate for a fix here.
5. **Diff the result:** copy `conventions/*/` (without the `.md` files) somewhere, format the copy with the new project's Prettier config, and diff it against the project. Whatever differs besides filled `// Per project:` placeholders is a fix to bring back.
6. **Clean up:** delete the Sanity project and its token, and the 1Password item.

Changes to plugin skills alone can be tried the same way: `--plugin-dir` loads them from your checkout.

**Before the PR:** add a `CHANGES.md` entry if the change affects what projects get, and update "Tested versions" if you ran a setup trial.
