@AGENTS.md

# <Project name>

<One or two sentences: what the site is, for whom.>

Rules for working in this project are in `.claude/rules/` (`core.md` is always loaded and indexes the rest) and procedures in `.claude/skills/`. They were set up from `functndev/skills` at the commit in `.claude/functn.json`. This file holds project facts only. `AGENTS.md` belongs to Next.js, which updates its block there; don't edit it.

## Links

- Branches: `develop` (default), <`stage` (test environment), if the project has one>, `main` (production)

- Productive project: <URL>
- Figma: <URL>
- Vercel project: <team>/<project>
- Preview URL of a branch: `https://<project>-git-<branch>-<team>.vercel.app/<path>/`
- Editor guide (Productive, see `.claude/rules/editor-guide.md`): <URL or "none yet"; delete this line if the project has no editor guide>

## Sanity

- Project ID `<id>`, dataset `<dataset>`, Studio at `<path>`. Settings: https://www.sanity.io/manage/project/<id>
- Organisation: <name> <(to be moved to the client's organisation), if that applies>.
- 1Password item: `<client> - <project>` in vault `<vault>` (<private link; it opens only for people with access to the vault>).

## Locales

`<default>` (default), `<other>`, …

## Design

- **Palette** (`src/styles/globals.css`): <token: use and contrast notes, one line each>.
- **Text styles** (`src/styles/typography.css`): <font families, and where the headline size switches>.
- **Breakpoints:** <name: width per Figma frame>.
- **Icons:** <library>, through `Icon`.

## Project-specific rules

<Rules that hold only for this project, e.g. a navbar behaviour or a headline treatment. Delete this section if there are none.>
