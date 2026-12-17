# Roadmap

Where this repo stands and what comes next. The README explains how it works; this file is the working list. Update it in the same PR as the work.

Last updated: 2026-12-16.

## Done

- [x] **Structure and decisions:** how rules reach projects, distribution, governance and layout, written down in the README's "How this works".
- [x] **Plugin and marketplace:** `functndev` marketplace with the `functn` plugin, without a version, so it tracks commits.
- [x] **Conventions:**
  - 13 topic files plus `core.md`, extracted from wien-ticket-b2b (`91bf66e`)
  - checked against the `sanity-check` and `next-starter` starters
  - each with reference code under `conventions/<topic>/`
- [x] **Procedures:** `new-section-type`, `new-routable-document-type`.
- [x] **Env and secrets** from lieblingsleiberl:
  - 1Password item per project, sections as labels, templates in git
  - the `vercel-env` tool in `scripts/`, with tests
  - deny rules for agents, tested
- [x] **Setup skill:**
  - one question per dialog
  - topics derived from the answers
  - reference code merged with the installers' files
  - empty `homePage` and `settings` documents seeded
  - subagents for the heavy steps, a short progress list
- [x] **Upgrade skill:** three-way merge for rules, procedures and scripts; reference-code changes proposed, not merged.
- [x] **Team decisions from the Dev Weekly notes:**
  - Vercel Deployment Protection instead of proxy auth (2026-12-16)
  - `Clients Dev - L6` as the default vault
- [x] **Lint, Prettier, Husky and `bunfig.toml` as reference code** in `conventions/core/`, from wien-ticket-b2b, with breakpoints and the icon package as settings (also settles import sorting, `singleQuote`, unused imports and `minimumReleaseAgeExcludes`).
- [x] **`CHANGES.md`:** what changed for projects, read by `/functn:upgrade`.
- [x] **Setup trials 1 and 2:** both produced a building project. Their fixes are in the conventions and the reference code.

## Next, in order

1. [ ] **Setup trial 3:** check its report and diff the project against the reference code (see "Testing a change" below), then fix what it found.
2. [ ] **Commit and push this repo.** Then in GitHub: branch protection on `main` with one required review from code owners (`.github/CODEOWNERS`, currently only the maintainer) and "Require linear history". Add the backups to `CODEOWNERS` once their GitHub usernames are known. The skills clone `main` from GitHub, so nothing works for others until then. Stage the deletion of `fallback-checklist.md` (`git add -A`).
3. [ ] **Link to this repo from Productive:**
   - the Dev Weekly page with the 1Password convention (2026-10-21), so it doesn't drift from `conventions/env-and-secrets.md`
   - the ticket ["AI-native project foundation"](https://app.productive.io/3591-functn-gmbh/tasks/22215512)
4. [ ] **lieblingsleiberl cleanup:**
   - `.claude/settings.json` with the deny rules from `env-and-secrets.md`
   - drop `!.env.template` from `.gitignore`, and unquote the `NEUTRAL_PASSWORD` reference
   - replace `scripts/vercel-env/` with the copy from this repo's `scripts/`, without its tests
   - check the `.env.tpl` references still resolve after the 1Password cleanup (2026-12-16 Dev Weekly)
   - replace basic auth (`src/proxy.ts`, `src/lib/basic-auth.ts`, credentials in the code) with Vercel Deployment Protection
   - longer term: `<SanityLive />` runs for every visitor and there's no publish webhook; move to the data-fetching convention through `/functn:upgrade` (lieblingsleiberl #136)
5. [ ] **wien-ticket-b2b to the plugin:**
   - Run `/functn:upgrade`. The project has no `.claude/functn.json`, so the upgrade adopts it.
   - Remove `skills-lock.json` and `.agents/skills/`.
   - Expect these changes: the env model, removal of basic auth, `@/public-env`, and the `pageBySlugQuery` without `...`.
6. [ ] **Team review of the conventions:** the "Alternatives" sections are mostly empty, and reasons for rules that get questioned should be added.
7. [ ] **Archive `sanity-check` and `next-starter`** once a real project has been set up with `/functn:setup`.

## Focus: Sanity API usage and performance

Our biggest operational pain point in late 2026: projects going over Sanity's API limits, and high Vercel function usage.

**Already in the conventions:**

- `<SanityLive />` only in Draft Mode.
- A 1.5 s debounce on its refreshes.
- No prerendering on previews and in local dev.
- Draft Mode–only components loaded on demand.
- One query per page, and settings through one query.

The evidence is in the "Why" of `sanity-data-fetching.md`, from Dan's smaXtec analysis (2026-11-25 Dev Weekly, PRs smaXtec#408 and #409).

**Open:**

- [ ] **Invalidation strategy:**
  - Today the publish webhook expires everything (`SANITY_CACHE_TAG`).
  - DDSG #486 shows the cost: the whole site regenerates about 65 times a day during editing, and a sync expires every product page every 15 minutes.
  - Sanity Check WG #55 proposes per-type or per-ID tags.
  - Decide, and update the convention and the reference revalidate route.
- [ ] **Synced data** (shop or booking systems): give each entity its own tag instead of one shared tag (DDSG #486).
- [ ] **Bot traffic:** a Vercel Firewall rule blocking common WordPress and scanner paths, and redirects for old URLs real visitors still hit. In DDSG about a quarter of all function runs were 404s. Candidate for the `go-live` checklist.
- [x] **Link prefetching:** no prefetch in Draft Mode, from lieblingsleiberl (`1f6b0ca`). Now a rule and in the reference `Link`.
- [ ] **Measure before and after:** check the projects that went over (smaXtec, DDSG, lieblingsleiberl #136) a few weeks after the fixes.
- [ ] **Share it with the team:** present it in a Dev Weekly, which closes Functn Dev #19 ("Learn: Next.js caching & Sanity cache invalidation").

## Accessibility

Today `core.md` asks for WCAG 2.2 AA by default, and a few rules cover focus rings, icons and alt text. Audits keep finding basic issues, so:

- [ ] **`accessibility` convention:** short rules for the findings that recur across projects. In functn-a11y's knowledge base (still a work in progress) the most frequent are:
  - contrast of text (4.5:1) and of UI components (3:1)
  - headings: always in the DOM, no skipped levels, eyebrows inside the heading
  - names for icon-only buttons
  - real form labels
  - dialog attributes
  - page titles that reflect the current state

  Link each rule to its functn-a11y entry, so functn-a11y stays the source of truth.

- [ ] **Contrast at setup:** check the palette's colour pairs when turning Figma into tokens, and write the allowed pairs into `CLAUDE.md`.
- [ ] **Reference code for the basics:** a skip link, `main` with an ID, and `prefers-reduced-motion`.
- [ ] **functn-a11y as a plugin** in this marketplace (`a11y-audit`, `a11y-fix`), run by the planned `check` skill.

## From lieblingsleiberl, needing a decision

From the comparison of 2026-12-16. lieblingsleiberl started from `sanity-check` and predates most conventions. Where it differs, the conventions are newer, except for these:

- [ ] **Single-language projects:** lieblingsleiberl dropped next-intl for typed labels (`d27e576`). Decide between next-intl with one locale (cheap to add more later) and a no-i18n variant.
- [ ] **Image credits:** our media plugin collects `creditLine`, but nothing projects or renders it. lieblingsleiberl has a `copyright` field on `mediaImage` shown as an overlay. Pick one.
- [ ] **Hotspot previews** on `mediaImage.image`, with the site's aspect ratios, so editors see the crops.
- [ ] **Video:** `mediaVideo` plus `SanityVideo` with Cloudflare media transforms; our conventions say nothing about video.
- [ ] **Forms:** a server action with zod, Turnstile and `after()` for side effects, with an injectable core for tests. Candidate for a new convention.
- [ ] **Small rules:**
  - a length limit for Portable Text (with a per-language variant)
  - a `schemas/fields/` folder for reusable field factories
  - `nuqs` with `<Suspense>` for URL state on static routes
  - timing-safe cron auth
  - `@sanity/orderable-document-list` as an approved plugin
- [ ] **Tooling:**
  - test and build in pre-push
  - colocated `*.test.ts` for pure logic as the test convention
- [ ] **Studio hosted on Sanity** (for Sanity's MCP and Context): `sanity.cli.ts` needs a PostCSS workaround and an `appId` (`9979500`).
- [ ] **functn feedback widget:** on every site, and in which environments.
- [ ] **Consent:** no consent banner in Draft Mode (add to the analytics candidate).
- [ ] **Dev aids:** grid overlay and a `/stylesheet` route that returns 404 in production.

## Alignment between projects and upstream

- [ ] **`propose` skill:** turn a project's local change into a PR here, with a "Why". The README's decision 1 and `/functn:upgrade status` already assume it; until it exists, open the PR by hand.
- [ ] **Try `status` and adoption** on lieblingsleiberl and wien-ticket-b2b once this repo is pushed.

## From Productive (2026-12-16 review)

Productive pages migrated from Confluence carry no reliable dates; these were checked against recent Dev Weekly notes and projects.

- [ ] **functn-it (it.functn.com):** conventions for functn's internal apps (Workers), explicitly not for websites or client projects, except `git/`, which covers every repo and stays the authority there (`core.md` links to it). Lift what applies to our projects from its secrets docs, and link its env section here. Answer the ticket ["Decide where dev conventions live"](https://app.productive.io/3591-functn-gmbh/tasks/21925664) accordingly.
- [ ] **Rebase merging in the org's git convention:** functn-it turns GitHub's "Rebase and merge" off, so a branch of logical commits merged on GitHub always gets a merge commit. Propose allowing it, as part of functn-it's open "squash or merge commits" question.
- [ ] **`stage` in the org's git convention:** functn-it's `git/branches.md` (decided 2026-11-04) knows only `develop` and `main`, but some projects keep a `stage` branch, and will in future. Propose `stage` as optional there (its own ruleset, support in `branch-rules/apply.ts`), with Chrillo. `core.md` already describes the flow with `stage`.
- [ ] **Setup questions for third-party services:** consent (Usercentrics settings ID), GTM ID, mail provider (Postmark server), Turnstile keys per domain, which Cloudflare account (the shared login is being replaced by a "Functn Clients" account). Neon and Upstash per project; no shared account documented.
- [ ] **Monitoring:** register new sites in probes.functn.com (HTTP, sitemap, Postmark) at go-live; the Vercel log drain to Grafana needs no project config. Find out how registration works (functn-it).
- [ ] **404 instead of 500** for bot paths (`/foo.php`) and invalid locales, so monitoring stays quiet (2026-01-14 Dev Weekly). Fits `links-and-pages` and the bot-traffic item above.
- [ ] **Tracking:** Usercentrics plus GTM with GA4 on every recent site; with App Router links GTM only sees `history_change`, so send `page_view` from the client (2026-07-29). Joins the analytics candidate.
- [ ] **Forms must verify Turnstile on the server** (after the Remus spam incident, 2026-10-07); the security register flags missing Turnstile and rate limits on many sites. Joins the Forms candidate.
- [x] **Item name tested with `op`:** a middle dot (`·`) is an invalid character in secret references, so items are named `<client> - <project>`, which `op inject`, `op run` and `op read` resolve (tested 2026-12-16).
- [ ] **functn-it's vault draft** (`docs/1password-vault-structure.md`) names Clients Dev items `<client> · <project> · <environment>` and calls the `.env` convention open. Update it to `<client> - <project>` (the middle dot doesn't work in `op://` references) with environment sections, and link to `conventions/env-and-secrets.md` here.
- [ ] **Smaller items:** Node 24 on Vercel without pinning it in `package.json` (answers the Node candidate); Sanity login by email and password, no Google login; Dependabot and update cooldowns (ticket 22109001); the draft go-live checklist (pages 704636, 705898) as a source for `go-live`, but check its trailing-slash rule first.
- [ ] **Outdated Productive pages to archive or update:** Frontend and Backend Conventions, Git-Workflow, "Credentials & Access Management" (old vault names), Maintenance Next.js Websites, the Usercentrics duplicates, and the contradicting Grafana pages.

## Sources still to mine

- [ ] **Slack**, especially `#dev-selbsthilfe`: recurring questions and answers are candidates for conventions or `CLAUDE.md` facts, and discussions of the Sanity performance problems may add evidence for the open invalidation decision. Needs the Slack connector signed in (`/mcp` → claude.ai Slack).

## Open decisions

- **Cache Components:** off for now (`sanity-data-fetching.md`, Alternatives). Evaluate as one deliberate migration.
- **Invalidation strategy:** see the focus above.
- **Agents committing and pushing on their own:** today `core.md` says only when the user asks. Decide whether projects or individual developers can opt in, e.g. for feature branches. Each developer's own Claude Code permissions may be enough, without a convention.

## Candidates for new conventions

From the starter comparison and the trials. Each needs a short team decision first.

- **Analytics and consent:** GTM only when an ID is set, consent through Usercentrics, tracking IDs on sections and buttons.
- **Security:** security headers and CSP (neither repo has them), part of the functn-wide security audit.
- **Testing:** what we test and with what. Today only `bun test` for the template checks.
- **CI:** lint, types, tests and build on PRs; nothing checks PRs today except Husky and the Vercel build.
- **Error pages:** `error.tsx` and `global-error.tsx`.
- **Node version:** pin it, or rely on the Vercel project setting.
- **Shared MCP config:** commit an `.mcp.json` with the Sanity MCP for Claude Code.
- **PR review depth:** see the [PR guide ticket](https://app.productive.io/3591-functn-gmbh/tasks/22215873); it may change the PR rules in `core.md`.

## Other plugins and repos

- [ ] **functn-a11y:** add a `plugin.json` and a marketplace entry here.
- [ ] **TaylorUI:** move `taylorui-component` into the TaylorUI repo with its own `plugin.json`, then list it here. Move `section-accordion` along: its field plan becomes the Sanity part of TaylorUI's accordion section template, next to the UI. Other recurring sections (text and media, cards, hero) follow the same pattern.
- [ ] **Org `.github`:** keep the PR template there; `core.md` reads it from there.

## Keeping the reference code working

The reference code isn't a runnable app on its own, so the only full check is a setup run. Until that runs in CI, the maintainer does a trial run after larger changes and after major releases of the packages in the README's "Tested versions", then updates that table.

## Testing a change

See "Working on this repo" in the [README](../README.md#working-on-this-repo).
