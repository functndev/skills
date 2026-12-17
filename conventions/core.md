# Core

Rules for every task in this project. Topic rules in `.claude/rules/` load when you touch matching files; when planning, read the relevant ones first (see the index).

## Topic rules

Before planning or changing anything in these areas, read the rule file:

- React components, their props, server vs. client, building from designs or handover HTML → `.claude/rules/components.md`
- Tailwind classes, colours, text styles, breakpoints, spacing, focus, icons → `.claude/rules/styling.md`
- UI text, locales, locale-aware navigation, localised Sanity fields → `.claude/rules/i18n.md`
- Fetching Sanity data, caching, revalidation, Draft Mode, the publish webhook, what a page loads → `.claude/rules/sanity-data-fetching.md`
- GROQ queries and partials, Sanity TypeGen → `.claude/rules/sanity-groq.md`
- Sanity schemas, Studio config and structure → `.claude/rules/sanity-schemas.md`
- AI Assist: translation, alt text, slug and SEO actions, the AI Assist options of every schema field → `.claude/rules/sanity-ai-assist.md`
- The client's editor guide in Productive, after any change editors notice in the Studio → `.claude/rules/editor-guide.md`
- URLs, links, page hierarchy, breadcrumbs, Presentation → `.claude/rules/links-and-pages.md`
- Page metadata, canonical and hreflang, sitemaps, robots, `llms.txt`, manifest → `.claude/rules/seo-metadata.md`
- JSON-LD structured data → `.claude/rules/structured-data.md`
- Sanity and local images, OG images, favicons → `.claude/rules/images.md`
- Environment variables, secrets, 1Password, `.env.tpl` → `.claude/rules/env-and-secrets.md`

Procedures (skills in `.claude/skills/`): `new-routable-document-type`, `new-section-type`.

## Rules

### Tooling

- **bun only** (`bun install`, `bun run`, `bunx`); npm/yarn/pnpm are rejected. Runtime is Node: don't add `bun --bun`.
- After changes, run and fix: `bun run format`, `bun run lint`, `bun run types:check`. Prettier sorts imports and Tailwind classes, so don't order them by hand.
- Never bypass Husky hooks (`--no-verify`).
- Keep `minimumReleaseAge` in `bunfig.toml`.
- Edit a Sanity document in `$EDITOR`: `bun run sanity:edit -- <document-id>`.

### Environment variables

- Server code imports `env` from `@/env`, client code `publicEnv` from `@/public-env`; never `process.env`.
- Never read, print or ask for secret values; adding a variable follows `.claude/rules/env-and-secrets.md`.

### Accessibility

- Everything you build meets WCAG 2.2 AA by default, including what a design or handover leaves out (names for icon-only buttons, real labels, heading levels, contrast). If a design can't meet it, say so in the PR instead of building it anyway.

### Access protection

- Protect preview and other non-public deployments with Vercel Deployment Protection. Never put auth in the proxy (`src/proxy.ts`): Next.js doesn't treat proxy bypasses as vulnerabilities, so proxy auth isn't a security boundary.

### Code

- Strict TS: no `any`; no `as` without a clear reason.
- Inline single-use values. Name a constant only when reused or when the name explains it (`SPEED_PX_PER_SECOND`). Same for CSS variables.
- **Comments** describe the code as it stands, in 1–2 lines, only saying what the code can't. Never mention removed code, earlier approaches or "the change"; that goes in the commit/PR. Match the file's comment density; no doc comments on obvious props.

### Asking the user

- When you need several answers, first give a short overview of everything you'll need, then ask one question at a time, with one question per dialog.

### Git

The org-wide git convention, its rulesets and the script that applies them are in [functn-it `git/branches.md`](https://github.com/functndev/functn-it/blob/main/git/branches.md). The rules here are what agents need from it.

- Commit, push and open PRs only when the user asks.
- `develop` is the default branch and deploys to staging or previews; `main` is production and only changes through a PR. Some projects also have `stage` for a test environment; `CLAUDE.md` says whether this one does.
- Work on a branch from `develop` named `<type>/<topic>` in kebab-case, e.g. `feat/contact-form` or `fix/checkout-errors`. Types: `feat`, `fix`, `polish`, `perf`, `refactor`, `chore`, `docs`.
- Commit messages follow Conventional Commits: `<type>(<scope>): <subject>`, with the same types.
- Rebase your branch on `develop` instead of merging `develop` into it (then `git push --force-with-lease`; never force-push `develop`, `stage` or `main`). Squash a branch whose commits are work in progress. Keep a branch of logical commits as they are: rebase it on `develop`, then either fast-forward locally (`git merge --ff-only`, then push) for a linear history, or merge it on GitHub with a merge commit. GitHub's rebase merge is off org-wide.
- Release: a PR from `develop` to `main` (with `stage`: `develop` to `stage`, then `stage` to `main`), merged with a merge commit, never squashed. A squashed release puts a commit on `main` that `develop` doesn't have.
- Hotfix: branch off `main`, PR to `main`, then a PR from `main` back to `develop` (with `stage`: to `stage` and `develop`) so the branches don't drift apart.

### Pull requests

- Draft PR against `develop`: `gh pr create --draft --base develop --body-file <file>`.
- Body uses the functndev template, with exact headings, every section filled from real changes, and inapplicable sections deleted:
  `gh api repos/functndev/.github/contents/pull_request_template.md -H "Accept: application/vnd.github.raw"`
- Link the Vercel preview of the page under review (the URL pattern is in `CLAUDE.md`). If the branch subdomain exceeds 63 chars, take the URL from the Vercel bot's comment.

### Rules in this project

- These rule files, and the code they came with, were copied from `functndev/skills` at setup, and this project owns them. Update them in the same change that adds, renames or removes a convention, file or helper they name. A rule pointing at something that no longer exists is worse than none.
- One bullet per rule, in the imperative. Give the reason in a clause only when an agent would otherwise apply the rule wrongly. Point to an example file rather than pasting code.
- Only rules (do, don't, where things go). Leave out how existing code works; agents can read it.
- Extend an existing bullet or file before adding a new one, and never restate a rule that's already here. New topic files get a line in the index above.
- Project facts (Sanity project, palette, breakpoints, links) go in `CLAUDE.md`, not here.

## Why

- `minimumReleaseAge` holds back package versions published in the last 3 days, so a compromised release is usually caught before it reaches us.

## Enforced by

- bun: `preinstall: bunx only-allow bun`. `devEngines.packageManager` in `package.json` makes npm refuse to install; bun itself ignores it (and `engineStrict`, as of bun 1.3).
- Husky: pre-commit runs lint-staged and `types:check`; pre-push runs lint and `types:check`.
- ESLint (`eslint.config.mjs`, grouped by convention): unused imports and variables, `process.env` (`n/no-process-env`, `no-restricted-imports`), plus the rules of `i18n` and `styling`.
- Prettier (`.prettierrc`): import order and Tailwind class order, single quotes.

## Code

Reference code from `functndev/skills`, copied to the project root by setup; the project owns it from then on.

- `eslint.config.mjs`: every lint rule the conventions name, grouped by convention. Set `BREAKPOINTS` and `ICON_PACKAGE`.
- `.prettierrc`, `.prettierignore`: import sorting (`@trivago/prettier-plugin-sort-imports`) and `prettier-plugin-tailwindcss`.
- `.lintstagedrc.js`, `.husky/pre-commit`, `.husky/pre-push`: the hooks.
- `bunfig.toml`: `minimumReleaseAge`.

Dev dependencies the copied config needs: `eslint`, `eslint-config-next`, `eslint-plugin-n`, `eslint-plugin-prettier`, `eslint-config-prettier`, `eslint-plugin-unused-imports`, `prettier`, `@trivago/prettier-plugin-sort-imports`, `prettier-plugin-tailwindcss`, `husky`, `lint-staged`, and `@types/bun` for `bun test`.

Package scripts to add: `"lint": "eslint"`, `"lint:staged": "lint-staged"`, `"format": "prettier --write ."`, `"types:check": "next typegen && tsc --noEmit"`, `"test": "bun test"`, `"prepare": "husky"`, `"preinstall": "bunx only-allow bun"`, and `devEngines.packageManager` `{ "name": "bun", "onFail": "error" }`.
