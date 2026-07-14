---
name: sanity-section-datamodel-from-figma
description: Sets up the Sanity CMS data model (schema, GROQ partials, Studio registration, typegen) for a new page section based on a Figma design, then optionally seeds themed example content into the dataset. Use this whenever the user shares a Figma link and asks to build, add, or scaffold a new page section, content block, or CMS section — e.g. "add a new hero/cards/testimonial section", "set up the Sanity model for this design", "turn this Figma frame into a section". Also use it when asked to create seed/test/example data for a page section, even without a fresh Figma link. Covers the data-model phase only — building the React/UI component that renders the section is a separate follow-up, not part of this skill. If a section-specific skill already exists for the section being built (e.g. `accordion-section`), use that instead — it already has the field plan worked out and defers back to this skill for the parts that are still generic.
---

# Sanity section from Figma

This skill captures the workflow for turning a Figma design into a working Sanity
data model in this repo: analyse the design, agree a field plan with the user,
build the schema/partials/registration, verify it, and optionally seed themed
test content. It does **not** cover building the React component — stop once the
data model is verified and offer that as the next step.

Check first whether a section-specific skill already exists for the section
being built (e.g. `accordion-section`) — those layer on top of this one with
an already-known-good field plan and section-specific quirks, so there's no
need to re-derive everything from the Figma design from a blank slate.

## 1. Analyse the Figma design

Parse the URL yourself before calling any tool: the file key is the path segment
right after `/design/` (or after `/branch/<key>/` for a branch URL — use the
branch key as the file key), and the node id is the `node-id` query param with
`-` replaced by `:`. Don't guess or invent a node id — if the URL has none, ask
the user for a node-specific link.

If more than one Figma-flavored MCP connector is available, use the one whose
`get_design_context`/`get_metadata` tools take `fileKey`/`nodeId` parameters
directly — that's the token/API-based connector this workflow needs. A
Figma-desktop-app connector may also be present; its tools take no such
parameters (they only work against whatever's selected in a running desktop
app) and won't work headlessly. Check the tool schemas if it's unclear which
is which rather than guessing.

Call `get_metadata` on the top node first — it's cheap and gives you the
structural overview (component variants, frame names, states) without pulling
full code for every node. Then call `get_design_context` on a small, deliberate
set of representative nodes — e.g. one open + one closed state of a repeatable
item, one with-image + one without-image variant — rather than every
permutation. Figma's MCP connector has a per-seat rate limit that a handful of
calls can exhaust.

**If you hit a rate-limit error**, don't retry silently and don't quietly give
up either. Tell the user directly what happened and ask how they want to
proceed — wait for the limit to reset, re-authenticate to a different
account/seat, or paste screenshots into the chat instead. Work with whatever
partial context you already pulled rather than blocking the whole task on it.

## 2. Identify the fields

Split fields into two groups:

-   **Section-level fields** — things like a heading or description sitting
    above the main content. Figma can't tell you whether a field is required, so
    explicitly ask the user rather than guessing.
-   **Item-level fields** — if the section contains repeatable items (accordion
    entries, cards, tabs, testimonials...), work out title/text/media/link per
    item. Component variants like `image=true/false` or designer annotations
    ("images are optional", "buttons are optional") are strong signals for which
    fields are optional — but verify singular vs. plural (e.g. "buttons" in an
    annotation doesn't necessarily mean an array; check the actual component
    instance for how many link/button slots it has).

Watch for component props that are visible in the design but aren't editorial
content — e.g. a rendered ordinal like `01`, `02`... next to each item. Unless
there's a concrete reason an editor would need to override it (custom
numbering, skipping numbers), that's a computed/positional value the React
component derives from array index later, not a schema field. If it's
ambiguous, that's itself worth asking the user about rather than silently
adding or omitting the field.

Before proposing types, read the existing schema conventions in this repo so
the new section fits rather than reinvents:

-   `src/sanity/schemas/documents/section-*.ts` — how existing sections are
    structured (fields, `groups`, icon, `preview`).
-   `src/sanity/schemas/objects/` — existing reusable object types. If the new
    section needs repeatable items, that's usually a new named object type here
    (see how `callout`/`quote`/`customerLocation` are structured), not an inline
    anonymous object.
-   `src/sanity/schemas/documents/link.ts` — links are modeled as a referenced
    `link` **document** (internal page ref or external URL, resolved at query
    time), not inline button fields on the section/item itself.
-   `src/sanity/schemas/documents/media-image.ts` — images are a referenced
    `media.image` document, not an inline image field.
-   The naming/internationalization conventions table in `AGENTS.md` (see
    `references/fallback-checklist.md` if that table is missing or out of date).

## 3. Present the plan and get agreement

Write the fields out as a table (section fields, then item fields if
applicable) with type and a short note — flag anything that's an assumption
rather than something directly evidenced by the design, e.g. "assumed plain
text, not rich text — confirm?".

If anything is ambiguous, it's fine (good, even) to resolve it with targeted
clarifying questions (e.g. via AskUserQuestion) before writing the table.
**But answering clarifying questions is not the same as agreeing to the plan.**
Those answers are inputs to the plan, not a sign-off on it. After folding them
in, you must still post the full, consolidated field table — every field, its
final type, and which variation/condition shows it — as its own message and
get an explicit go-ahead ("yes", "looks good", "build it", etc.) on _that
specific message_ before writing a single line of schema code. Don't fold the
final table into the same message where you announce you're starting to build,
and don't treat silence or moving on to another topic as agreement — if the
user hasn't responded to the table yet, you don't have agreement.

**Do not write any schema code until the user agrees the plan is right.** When
they push back on a field (type, name, required-ness, singular vs. plural),
treat it as a correction to carry through every downstream artifact once you
build — not a one-off tweak to just the first file you touch.

## 4. Build it

Prefer `AGENTS.md`'s own checklist for adding a section (look for a heading like
"Add a new section type") over anything below — it reflects this specific
codebase and may have evolved since this skill was written. Only fall back to
`references/fallback-checklist.md` if `AGENTS.md` doesn't exist or doesn't cover
this workflow.

Whichever source you follow, the shape of the work is:

1. Schema file(s) — the section document, plus a new object type under
   `schemas/objects/` if it has repeatable items.
2. Register everything in `src/sanity/schemas/index.ts`.
3. Add the section type to `PAGE_SECTION_REFERENCES` in `src/sanity/constants.ts`
   — keep this array in alphabetical order.
4. Add a `S.documentTypeListItem(...)` entry in `src/sanity/structure.ts` so
   editors can find it in the Studio sidebar — easy to forget since nothing
   breaks if you skip it, it just makes the type unreachable in the UI. Keep
   this list alphabetical too.
5. GROQ partial(s) for the new section (and item type, if separate), following
   the locale-coalescing pattern used by existing partials.
6. Add the dispatch branch to `sectionsPartial` in `src/sanity/partials/sections.ts`.
7. Add an entry to the `partialTypes` query and export a named type in
   `src/lib/types/sanity.types.ts`.
8. Run `npm run sanity:generate:types`.

Then verify: `npm run types:check` and `npm run lint`. Format **only the files
you touched**, and do this with `npx prettier --write <files>` directly rather
than `npm run format` — the `format` script is hardcoded as `prettier --write .`
in `package.json`, so `npm run format -- <files>` doesn't scope it, it just
appends your paths onto the existing `.` and still formats the whole repo.
Running Prettier repo-wide has previously duplicated a stray comment line in
`AGENTS.md` unrelated to the task at hand, so going straight through `npx
prettier` on just the touched files avoids that collateral damage.

Do not start building the React component that renders the section — that's a
natural next step but is out of scope for this skill, and only happens if the
user explicitly asks for it separately. This is the only thing to stop for.
Once verification passes, tell the user the data model is ready and go
straight on to step 5 below in the same turn — do not end your turn just
because verification passed; offering to seed data is still a required part
of finishing this skill, not an optional bonus step.

## 5. Offer to seed example data

Ask whether the user wants example/test content seeded into the dataset —
don't assume yes just because the schema is done. If they say yes, follow
`references/seed-data-guide.md` for the mechanics (finding the right
project/dataset, matching the exact document shape the schema expects,
covering the field-variation matrix, reusing existing content instead of
duplicating it, and publishing so the content is actually queryable).

Theme the example content on what the project is actually about. A quick check
of `AGENTS.md`/`CLAUDE.md` and a sample of existing document content usually
makes this obvious; if it's genuinely unclear, ask the user for the theme
rather than inventing one.

## Before you end your turn

This skill is only complete once all three of the following have actually
happened — not just the ones that fit naturally into whatever you were doing
right before you'd otherwise stop:

1. **Plan agreement** — you posted the full consolidated field table and got
   an explicit go-ahead on it (not just answers to clarifying questions).
2. **Build verified** — schema/partials/registration are in place and
   `types:check` + `lint` both pass.
3. **Seed data offered** — you explicitly asked whether to seed example
   content, and either did it or the user said no.

If a mid-task correction, a follow-up question, or anything else pulls you
into a side loop (e.g. re-verifying after a field tweak), that loop is not a
substitute for whichever of the three checkpoints above you haven't hit yet.
Before ending your turn, check this list against what actually happened in the
conversation — don't rely on a feeling of "I already wrapped this up."

## Key files map

```
src/sanity/schemas/documents/section-*.ts   section documents
src/sanity/schemas/objects/                 reusable object types (item shapes, etc.)
src/sanity/partials/section-*.ts            GROQ partials per section
src/sanity/partials/sections.ts             sectionsPartial dispatcher
src/sanity/constants.ts                     PAGE_SECTION_REFERENCES
src/sanity/structure.ts                     Studio sidebar structure
src/lib/types/sanity.types.ts               partialTypes + named type exports
```
