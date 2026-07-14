---
name: taylorui-component
description: Pull a component or page-section template from the in-house TaylorUI library (github.com/functndev/taylorui, docs at taylorui.functn.com) into this project and adapt it to fit — versions, icons, data, and styling. Use this whenever the user asks to add, pull in, copy over, or integrate any TaylorUI component (e.g. "add the TaylorUI button", "pull in the carousel from TaylorUI") or a TaylorUI-backed page section (e.g. "build a Cards section using TaylorUI", "use TaylorUI for the testimonial section"). TaylorUI is not an npm package — its components are copied into the project and customized, never installed as a dependency. If a section-specific skill already exists for the section being built (e.g. an `accordion-section` skill), prefer that skill instead — it already has the field plan and TaylorUI paths worked out and will delegate back to this skill for the generic mechanics.
---

# TaylorUI component integration

TaylorUI ships as source you copy and adapt, not a package you install. This
skill covers two related but distinct jobs:

-   **Flow A — a single component**: the user wants one piece of UI (a button,
    a carousel, a form field) with no CMS/page-section angle.
-   **Flow B — a page section**: the user wants a full section backed by a
    TaylorUI _section template_, which itself is built from one or more
    TaylorUI components. Flow B is a superset of Flow A — run Flow A once per
    component the section depends on, then do the section-specific wiring on
    top.

If it's not obvious which flow applies from the request, ask — a "component"
request and a "section" request lead to different target folders and, for
sections, a data-wiring step that solo components don't have.

## Get the source

Shallow-clone `https://github.com/functndev/taylorui` once per session rather
than fetching the rendered docs site page-by-page — the docs pages are just
MDX files in the same repo (`src/app/docs/**/page.mdx`, `src/app/components/
<name>/page.mdx`, `src/app/sections/<name>/page.mdx`), and reading them
locally is faster and more complete than converting the live site to
markdown.

```bash
git clone --depth 1 https://github.com/functndev/taylorui.git <scratch-dir>/taylorui
```

## Flow A: pulling in a single component

1. **Find the component's docs page** at `src/app/components/<name>/page.mdx`
   in the clone. It lists the 3rd-party dependency versions and the folders
   to copy — this is the authoritative per-component list, more specific than
   the general baseline table in `docs/getting-started`. Only install what
   this specific component's page actually asks for; don't blindly install
   everything from the getting-started baseline table if this component
   doesn't use it (e.g. `class-variance-authority` is a "you'll probably need
   it eventually" baseline recommendation, not a per-component requirement —
   grep the actual source files for `cva(` before installing it).

2. **Check dependency versions.** Compare each required package against this
   project's `package.json`. If the installed version is lower than required,
   ask the user before bumping it — don't upgrade silently. After running
   `npm install pkg@^X.Y.Z`, re-check `package.json` — npm sometimes rewrites
   the caret to match the actually-resolved version (e.g. asking for
   `^3.5.0` can result in `^3.6.0` being written if that's what resolved),
   which can silently override the exact version the user agreed to. Fix it
   back if so.

3. **Copy the required folders**, preserving TaylorUI's internal path
   structure (`/components/<name>/` in TaylorUI → `/components/<name>/` in
   this project). If the destination folder already exists:

    - Check `git log --follow` on the existing file(s) and grep for importers
      (`grep -rn "components/<name>"`) before deciding anything — an existing
      file with no importers and a commit history mentioning TaylorUI is
      likely unfinished prior integration work worth finishing, not dead code
      to leave alone or an unrelated collision.
    - If it's genuinely a different, actively-used component that happens to
      share a name, rename the new one rather than overwriting.
    - If it's a prior TaylorUI copy, diff it against the fresh clone: reuse
      and refine in place, keeping any deliberate prior customization (e.g.
      colors already adjusted to the project's palette) and layering the rest
      of this checklist on top.
    - For `/lib/` files specifically (hooks, `cn.ts`, etc.), copy the whole
      folder's contents per TaylorUI's getting-started guide, but diff any
      file that already exists in the project first — a comment or docstring
      difference isn't worth flagging, but a real behavioral difference is
      worth surfacing before overwriting.

4. **Replace the icon library.** TaylorUI uses Remix icons
   (`@remixicon/react`). Check `AGENTS.md` and `package.json` for what this
   project actually uses — if it's already Remixicon, this step is a no-op
   for the _library_, though you may still want to pick different icon
   _shapes_ to match a specific design (that's a design decision, not a
   library-replacement one). If the project uses something else, swap every
   icon import for the closest equivalent shape in the project's library.

5. **Extract `STRINGS_TO_REPLACE`.** Grep the copied file(s) for
   `STRINGS_TO_REPLACE` — not every component has one. If present, move each
   string into `src/messages/en.json` under a sensible namespace, translate
   it into the other locale files (`de`, `fr`, `nl`, `da` — see the project's
   i18n conventions in `AGENTS.md`), replace the hardcoded reference with
   `useTranslations`/`getTranslations`, and delete the `STRINGS_TO_REPLACE`
   object once nothing references it.

6. **Map colors and typography to the project's own tokens.** Go through
   every raw Tailwind color/font utility in the copied file and replace it
   with whatever's defined in `globals.css` (colors) and `typography.css`
   (heading/body/label scale) — matching by the actual rendered size/color,
   not just by a similar-sounding name. Prefer an existing token that's
   slightly off from the source design over an arbitrary value like
   `text-[#162622]` — hardcoded one-off values defeat the point of having a
   token system, and a small numeric difference is much cheaper to live with
   than an undocumented magic value.

7. **Verify**: `npm run types:check` and `npm run lint`. Format only the
   files you touched with `npx prettier --write <files>` directly — do not
   use `npm run format` even scoped with extra args, it's hardcoded to
   `prettier --write .` in this project's `package.json` and will reformat
   the whole repo regardless of what paths you pass it.

## Flow B: pulling in a page section

Everything in Flow A applies to every component the section imports — do
that first for each one. On top of that:

1. **Find the section's docs page** at `src/app/sections/<name>/page.mdx`
   and its source at `src/components/sections/<name>/<name>-section.tsx`
   (plus a `<name>-section.data.tsx` holding TaylorUI's placeholder fake
   data — read this to see the exact shape of props/data the section
   expects, which is your map for step 3 below).

2. **Flatten the folder structure to match this project's convention.**
   TaylorUI nests section templates in their own subfolder
   (`components/sections/<name>/<name>-section.tsx`). This project keeps
   section components flat, one file per section directly under
   `src/components/sections/` (e.g. `text-section.tsx`,
   `text-media-section.tsx`) — put the new one at
   `src/components/sections/<name>-section.tsx`, not in a subfolder.

3. **Replace the placeholder data with real CMS data.** The section's
   `.data.tsx` file is fake data shaped like whatever props the section
   component expects — replace that entirely with a `section` prop typed
   from the Sanity partial for this section (see the `sanity-section-from-
figma` skill for how that type gets created during the data-model phase).
   Delete the import of the `.data.tsx` file; it shouldn't ship.

4. **Wire the section into the dispatcher.** Add a `case` for the new
   section's `_type` in the switch statement in
   `src/components/sections/section.tsx`, per the "Add a new section type"
   checklist in `AGENTS.md` (or `sanity-section-from-figma`'s fallback
   checklist if that's missing).

5. **Watch for CSS custom properties the component references but never
   sets in its own JS** (e.g. a copied Accordion panel animating via
   `--disclosure-panel-height` with no visible `useEffect` setting it).
   Before assuming this is a bug you need to fix with manual height
   measurement, check whether the underlying primitive library (react-aria,
   Radix, etc.) manages that variable automatically — it often does, and
   reimplementing it is wasted work.

## Verifying the result

After building, start the dev server and actually look at it — don't just
rely on `types:check`/`lint` passing. If there's existing seed/test content
for this section (see `sanity-section-from-figma`'s seed-data step) or a
reference/kitchen-sink page that lists section types, attach the section
there and check it in the browser: expand/collapse or other interaction
states, mobile layout, and the console/network tabs for errors. One thing
worth knowing about the preview tools specifically: after triggering a click
via `preview_eval`, read back state (e.g. `aria-expanded`) in a _separate_
`preview_eval` call rather than the same script — React's state update hasn't
necessarily flushed to the DOM by the time a synchronous script right after
`.click()` reads it back.
