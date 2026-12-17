# Inventory: wien-ticket-b2b

> Historical snapshot from the start of this repo (2026-11-25). For the current state see [roadmap.md](roadmap.md).

What [`functndev/wien-ticket-b2b`](https://github.com/functndev/wien-ticket-b2b) does today, which parts should become shared conventions in this repo, and what's missing.

Snapshot: `main` at `b6e09b4` (2026-11-25). The repo started 2026-10-28; `AGENTS.md` was added 2026-11-05.

## Summary

- **`AGENTS.md` is the most valuable part.** It's 138 lines of concrete, imperative rules. About two thirds are generic to our stack (Next.js + Sanity + next-intl + Tailwind v4 on Vercel). The other third covers this project only: Sanity project ID, Wien Ticket palette, navbar CTA, staggered headlines.
- **Many rules are enforced, not just written down.** ESLint bans `process.env`, JSX string literals, non-i18n `next/link`, the wrong icon imports and off-grid breakpoints. Husky runs lint, `lint-staged` and the type check. Bun blocks other package managers and won't install packages published in the last 3 days.
- **The 1Password `.env` setup is already in place** (`.env.tpl` + `op inject`), so it can serve as the reference implementation.
- **Missing entirely:** tests, CI, security headers and scanning, a11y checks, and a documented token pipeline from Figma.

## What exists, sorted by where it should live

### A. Generic conventions → this repo (`conventions/` or an `AGENTS.md` template)

From `AGENTS.md`, with project names removed:

| Area                    | Rules worth extracting                                                                                                                                                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tooling                 | bun only (`only-allow`, `devEngines`, `engineStrict`); run format, lint and types after every change; never `--no-verify`; regenerate Sanity types after schema or query changes and commit them; never edit generated types                                                        |
| Env                     | import `env` from `@/env` (t3-env + zod), never `process.env`; new vars go in `src/env.ts` **and** `.env.tpl`; never commit `.env` or print secrets                                                                                                                                 |
| Code                    | strict TS, no `any`, no unexplained `as`; no JSX string literals (next-intl, both locale files share the same keys); i18n-aware navigation imports; server components by default                                                                                                    |
| Comment style           | describe the code as it stands, 1–2 lines, never narrate history                                                                                                                                                                                                                    |
| Component API           | single-element components take `ComponentProps<'tag'>`, spread order `{...props}` → own attrs → `className` last in `cn()`                                                                                                                                                          |
| Designs and handover    | use shared components and text styles as they are; handover HTML provides behaviour and semantics, not structure. This already partly covers the prototype/handover experiments.                                                                                                    |
| Sanity fetching         | all `sanityFetch` in `src/lib/api/<domain>.ts`; always tag; one query per page; project only rendered fields; no `...`; static `(website)` routes; `<SanityLive />` only in Draft Mode; webhook revalidates the global tag. Top priority: **minimise API traffic**.                 |
| GROQ                    | `defineQuery()`, queries named by their result, partials with `@sanity-typegen-ignore`, the localised field pattern                                                                                                                                                                 |
| Schemas                 | folder layout; one Portable Text block type per field; AI Assist opt-in/out rule for every field; field descriptions written for editors                                                                                                                                            |
| Routing recipe          | 10-step checklist for a new routable document type → **skill candidate**                                                                                                                                                                                                            |
| Links and pages         | never build hrefs by hand; `getLinkProps()` / `get*Href()` helpers; trailing slashes                                                                                                                                                                                                |
| Structured data         | JSON-LD via `schema-dts`, `@id`/`url` from code, never from the CMS                                                                                                                                                                                                                 |
| Styling                 | classes inline only; canonical Tailwind classes; no `px` except borders; palette-only colours (Tailwind defaults disabled); text-style utilities only; fixed breakpoints, one per Figma frame; gutter utilities; `focus-ring` on every interactive element; Phosphor through `Icon` |
| Images                  | `SanityImage` component with layout modes; keep the Vercel image widths/formats/qualities lists short because each one is billed                                                                                                                                                    |
| PRs                     | draft PR against `develop`; org PR template (`functndev/.github`); preview link to the changed page                                                                                                                                                                                 |
| Maintaining `AGENTS.md` | update it in the same change; one imperative bullet per rule; point to files instead of pasting code; rules only. **Adopt this as the style guide for all our convention docs.**                                                                                                    |

### B. Shared tooling → this repo (`configs/`) or the setup skill

- `eslint.config.mjs`: the custom rules above, including the breakpoint regex ban. Breakpoint names and icon libraries need to be configurable per project.
- `.prettierrc`: import sorting + Tailwind class sorting.
- `.lintstagedrc.js`, `.husky/pre-commit` (lint-staged + types), `.husky/pre-push` (lint + types).
- `bunfig.toml`: `minimumReleaseAge = 259200` (3 days). This is a cheap supply-chain protection and should be standard.
- `tsconfig.json`, `next.config.ts`: `trailingSlash`, the image allow-list rationale.
- `src/env.ts` skeleton, `src/proxy.ts` (basic auth + next-intl), `api/revalidate` and `api/draft-mode` routes.
- `.vscode/mcp.json` / `.cursor/mcp.json` with the Sanity MCP.
- `.claude/launch.json` (dev server).

### C. Skills that already exist or should be created

| What                                                                             | Status                                                                                                             | Proposal                                                                                       |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `sanity-section-datamodel-from-figma`, `section-accordion`, `taylorui-component` | installed from `functndev/skills` via `npx skills` (`.agents/skills/` + `skills-lock.json`)                        | Installing already works this way. Keep it.                                                    |
| `sanity-best-practices`                                                          | installed from `sanity-io/agent-toolkit`                                                                           | Add it to the default install list.                                                            |
| `sanity-check-setup`                                                             | local copy, not in `skills-lock.json`; seeds **sanity-check starter** demo IDs (`intro-section`, `facebook-link`…) | Leftover from the starter repo. Replace it with a generic seed skill in this repo, or drop it. |
| New routable document type                                                       | 10-step checklist in `AGENTS.md` (and `docs/adding-a-routable-document-type.md`)                                   | Move it to a skill so `AGENTS.md` stays short.                                                 |
| 1Password env                                                                    | `.env.tpl` + README section                                                                                        | `env-1password` skill (see below).                                                             |
| Revalidation webhook setup                                                       | README table                                                                                                       | Part of the `project-setup` skill.                                                             |

### D. Project-specific (stays in the project)

Sanity project ID and dataset, the Wien Ticket palette values and contrast notes, Rubik/Arimo, navbar/CTA behaviour, staggered headlines, contact form (Brevo), LinkedIn feed (Elfsight/Usercentrics), the Productive editor guide link.

## The 1Password convention as implemented

- `.env.tpl` is committed (`.gitignore`: `.env*` with an exception for `!.env.tpl`). Local setup: `op inject -i .env.tpl -o .env`.
- Secrets live in one **Secure Note per project**, `env <project> production`, in the vault `Web Admin - L5`. Each field is named exactly like its variable.
- Values that differ per environment (`NEXT_PUBLIC_DEV_HTTP_AUTH`) are literals in the template, not references.
- Fallback: `vercel env pull .env`.
- Settled since: see [`conventions/env-and-secrets.md`](../conventions/env-and-secrets.md). To match it, wien-ticket-b2b needs its item renamed to `wien-ticket-b2b .env` with `shared`/`development`/`production` sections, `NEXT_PUBLIC_DEV_HTTP_AUTH` moved from a literal into the item, `.env.local` instead of `.env`, and the `vercel env pull` fallback removed from its README.

## Gaps relative to your list

| Topic                  | Current state                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CI**                 | No `.github/` at all. The only gates are Husky (local, bypassable) and the Vercel build. Nothing checks lint, types or tests on a PR.                                                                                                                                                                                                                           |
| **Testing**            | No test runner, no tests, no testing rule in `AGENTS.md` (`.gitignore` lists `/coverage`, a leftover from the template).                                                                                                                                                                                                                                        |
| **Security**           | No security headers or CSP in `next.config.ts`. No dependency audit, secret scanning or automated PR review. The good parts: webhook signature check, a token kept server-only, zod-validated contact input, a time-trap against bots, the 3-day release-age gate. The contact route has no rate limiting. `/api/*` routes sit outside basic auth (documented). |
| **A11y**               | Good foundations: `focus-ring`, contrast rules, React Aria, inert navbar, skip links. But `functn-a11y` isn't installed and there's no axe check.                                                                                                                                                                                                               |
| **TaylorUI**           | The `taylorui-component` skill is installed, but neither the code nor `AGENTS.md` mentions TaylorUI. Components use `react-aria-components` directly (10 files). It's unclear which components came from TaylorUI.                                                                                                                                              |
| **Design foundations** | Tokens live in `globals.css` (`:root` + `@theme inline`, Tailwind defaults off) and `typography.css`, with a `/styleguide` route. They were transcribed by hand from Figma. There's no repeatable Figma-variables → CSS step, and token names aren't aligned with TaylorUI.                                                                                     |
| **Claude MCP config**  | The Sanity MCP is committed for Cursor and VS Code but there's no `.mcp.json` for Claude Code.                                                                                                                                                                                                                                                                  |

## Inconsistencies and leftovers spotted

- The README says headings switch size at **`md`**; `AGENTS.md` says **`lg`**.
- The README says Husky runs "the build on push"; `.husky/pre-push` actually runs lint + types.
- `package.json` still has `"name": "next-app"` (from the starter).
- `docs/environment-variables.md` says client vars go in the "`server` object" (they go in `client`), and it doesn't mention `.env.tpl`.
- `sanity-check-setup` seeds starter demo content that doesn't match this project's schemas.

These are small, but they show the drift you get when you copy the most recent project. Each one would be copied into the next project.

## Proposed next steps in this repo

1. ~~**Split `AGENTS.md`**~~ Done: [`conventions/`](../conventions) and [`procedures/`](../procedures); see the README for how they reach projects.
2. **Move tooling configs (B)** into `configs/` or a small npm package (`@functn/eslint-config` etc.), with breakpoints and icon library as parameters.
3. **Write `project-setup` + `env-1password` skills**, using this repo's files as the reference.
4. **Draft decisions on the gaps:** CI workflow template, testing proposal, security checklist + headers, a11y install, Figma token pipeline aligned with TaylorUI.
5. Optionally, send the inconsistencies above as a small cleanup PR to wien-ticket-b2b.
