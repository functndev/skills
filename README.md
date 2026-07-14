# Skills

A collection of AI skills maintained for use across our projects. Each skill packages up a workflow — conventions, checklists, and step-by-step guidance — that an AI coding agent can load when it's relevant to the task at hand, so knowledge that would otherwise live in someone's head (or get re-explained in every project) is captured once and reused everywhere.

Skills are a convention supported by several agents — Claude Code, Cursor, Gemini, and others — rather than something tied to one tool. We install them with the `npx skills` CLI precisely so that everyone on the team can pull the same skills into their project regardless of which agent they use.

Skills live under [`skills/`](skills), one folder per skill.

Installation is handled by the [`skills` CLI](https://www.npmjs.com/package/skills) — see its docs for the full command reference and the list of supported agents.

## Installing all skills

When starting a new project, install every skill in this repo in one go:

```bash
npx skills add functndev/skills --all
```

`--all` installs every skill to every agent it detects in your project without prompting. Run `npx skills add functndev/skills` on its own if you'd rather be prompted to choose which skills and agents to install to.

## Installing a single skill

To pull in just one skill instead of the whole set, pass its name with `--skill`:

```bash
npx skills add functndev/skills --skill <skill-name>
```

## Other helpful commands

```bash
# List all skills available in this repo, without installing anything
npx skills add functndev/skills --list

# List the skills already installed in this project (or globally with -g)
npx skills list

# Update installed skills to their latest versions from this repo
npx skills update

# Remove one or more installed skills
npx skills remove <skill-name>
```

## Available skills

### [`sanity-section-datamodel-from-figma`](skills/sanity-section-datamodel-from-figma)

Sets up the Sanity CMS data model (schema, GROQ partials, Studio registration, typegen) for a new page section based on a Figma design, then optionally seeds themed example content into the dataset. Covers the data-model phase only — building the React/UI component is a separate step.

```bash
npx skills add functndev/skills --skill sanity-section-datamodel-from-figma
```

### [`section-accordion`](skills/section-accordion)

Adds an Accordion (expandable FAQ-style list) page section end to end — both the Sanity data model and the TaylorUI-backed UI. Builds on `sanity-section-datamodel-from-figma` and `taylorui-component`, layering on the field shape and design decisions already validated for this section.

```bash
npx skills add functndev/skills --skill section-accordion
```

### [`taylorui-component`](skills/taylorui-component)

Pulls a component or page-section template from the in-house TaylorUI library (`github.com/functndev/taylorui`) into a project and adapts it to fit — dependency versions, icons, data wiring, and styling tokens. TaylorUI ships as source to copy and customize, not an installable package.

```bash
npx skills add functndev/skills --skill taylorui-component
```
