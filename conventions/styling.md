---
paths:
  - 'src/**/*.{tsx,css}'
---

# Styling

Tailwind v4. The theme lives in `src/styles/globals.css` (`:root` + `@theme inline`) and `src/styles/typography.css`; there's no Tailwind config. Palette, breakpoints and text style names are listed in `CLAUDE.md`.

Depends on: components

## Rules

- **Classes inline** in `className`/`cn()`, one condition per variant combination. Never move class strings into objects, constants or variables.
- **Canonical classes** wherever they exist (`size-4.5`, `gap-1.25`, `aspect-4/3`). Arbitrary values only when there's none (`size-[1em]`). No `px` for spacing, sizes or fonts (borders and rings are fine). No theme tokens for one-off sizes.
- **Colours from the palette only**; Tailwind's default palette is disabled. Never hex, `rgb()` or arbitrary colours; add a token to `globals.css` if one is missing. Follow the palette's contrast rules in `CLAUDE.md`.
- **Text styles** only (`text-heading-*`, `text-body-*`, `text-label-*`), never hand-combined size/weight/family. Don't override a heading size to match a Figma frame; note it in the PR instead. New text styles also go in `TEXT_STYLES` in `src/lib/cn.ts`.
- **Breakpoints:** one per Figma frame. Never add others or `min-[…]:`/`max-[…]:`; container queries are fine. Stay fluid between frames and check at 320px and at each frame width.
- **Gutters:** `px-page-gutter` (default) or `px-page-gutter-wide` (near edge to edge), with any spacing utility. No page-width wrapper components.
- **Section backgrounds:** none unless the design has a non-white colour (an opaque section hides overflowing shadows from the one above).
- **Focus:** `focus-ring` on every interactive element (`focus-ring-inverse` on dark). Use `manual-focus-ring` with a variant to show focus on a container, e.g. `has-[a:focus-visible]:manual-focus-ring`. Ring utilities replace `shadow-*`.
- **Icons:** the project's one icon library (see `CLAUDE.md`), rendered with `Icon` (`@/components/ui/icon`). `aria-hidden` by default; pass `label` when meaningful.

## Example

See `.claude/rules/components.md` for `cn()` with inline variant classes.

## Enforced by

- Breakpoints: ESLint `no-restricted-syntax` rejects `min-[…]`/`max-[…]` in class strings, and every Tailwind default breakpoint name (with its `max-` variant) that isn't in `BREAKPOINTS` in `eslint.config.mjs`.
- Class order: `prettier-plugin-tailwindcss`.
- Palette: Tailwind's default colours are reset in `globals.css`, so other colour classes don't exist.
- Icons: ESLint `no-restricted-imports` blocks every icon package other than `ICON_PACKAGE` in `eslint.config.mjs`.

## Code

Reference code from `functndev/skills`, copied into the project at these paths by setup; the project owns it from then on.

- `src/styles/globals.css`: palette and gutter tokens, the default palette reset, breakpoints, `focus-ring` and `manual-focus-ring`, and the reduced-motion reset. Replace the tokens and breakpoints with the Figma file's.
- `src/components/ui/icon.tsx`: `Icon`, which renders any icon component of the project's library at the font size, `aria-hidden` unless it gets a `label`.
- `src/styles/typography.css`: placeholder text styles (`text-heading-*`, `text-body-*`, `text-label-*`). Replace them with the Figma file's.
- `src/lib/cn.ts`: `cn()` with `TEXT_STYLES`, so tailwind-merge keeps text styles next to colours. Replace the list with the project's text styles.
