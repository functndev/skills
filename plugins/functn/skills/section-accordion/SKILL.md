---
name: section-accordion
description: Add an Accordion (expandable FAQ-style list) page section to the site, end to end — the Sanity data model and the TaylorUI-backed UI. Use this whenever the user asks to add, build, or set up an Accordion section, an FAQ section, or an expandable-questions section, especially alongside a Figma link. This is a specialization of the general `sanity-section-datamodel-from-figma` and `taylorui-component` skills — read those for the underlying mechanics (Figma analysis, field plan, TaylorUI copy steps); this file only captures what's specific to Accordion — a field shape already built in our projects, and the design/behavior decisions that came out of building it.
---

# Accordion section

This is a two-phase job, same as any section: data model, then UI. Both
phases below assume you've read `sanity-section-datamodel-from-figma` and
`taylorui-component` respectively — this file adds only the Accordion-specific
answers on top of those general workflows, so you're not re-deriving them
from scratch every time.

The project's own rules decide naming and structure. The names below follow
the current conventions; if the project's `.claude/rules/` say otherwise, the
project wins.

## Phase 1: data model

Follow `sanity-section-datamodel-from-figma`'s workflow (analyse the Figma
link if one is given, present the plan, get agreement, build via the
project's `new-section-type` procedure). The field shape below has been built
for real — treat it as the starting proposal to present, not something to
apply without checking the new Figma design still matches it.

**Section — `sectionAccordion`:**

| Field          | Type                                    | Notes                                                                                     |
| -------------- | --------------------------------------- | ----------------------------------------------------------------------------------------- |
| `internalName` | `string`                                | Studio-only name and preview title                                                        |
| `overline`     | localised string, optional              | The small label above the headline, e.g. "FAQ"                                            |
| `headline`     | localised string                        | Use the project's headline type instead if it has one                                     |
| `subheading`   | localised text, optional                | One to three sentences below the headline                                                 |
| `cta`          | reference → `LINK_REFERENCES`, optional | A single button below the subheading                                                      |
| `items`        | array of `accordionItem`, at least one  | Shown in this order                                                                       |
| `isFaq`        | `boolean`, default `false`              | Adds FAQPage structured data (JSON-LD) with every question and answer; off for other uses |

**Item — `accordionItem` (object):**

| Field      | Type                                                | Notes                                                                                    |
| ---------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `question` | localised string, required in every language        | The clickable headline                                                                   |
| `answer`   | localised Portable Text, required in every language | Its own block type, `blockSectionAccordionAnswer` (paragraphs, bold, links, short lists) |

**Variants seen in other designs** — add only if the design shows them:

- A per-item image: reference → `mediaImage`, optional.
- A per-item link: reference → `LINK_REFERENCES`, optional and **singular**. A
  design annotation saying "buttons" (plural) at the section level usually
  still means one optional link _per item_; check the component instance
  before modelling an array.
- `openByDefault` on the item (`boolean`, default `false`): the item starts
  expanded.
- `allowsMultipleExpanded` on the section (`boolean`, default `false`): more
  than one item can be open at once.

Don't add a stored `number`/`order` field for a visible `01`, `02`… ordinal
next to each item — that's derived from array position in the UI, not
editorial content, unless an editor has a concrete reason to override it
(custom numbering, skipping numbers).

Naming: reuse `sectionAccordion` / `accordionItem` / `accordionPartial` (with
`accordion` as its `partialTypes` key) as-is — consistent naming across
projects is more useful than a project-specific variation with no real reason
behind it.

## Phase 2: UI

Follow `taylorui-component`'s Flow B (pulling in a section template). Source:
`components/accordion` (the primitive) and `sections/accordion` (the
template), both from `github.com/functndev/taylorui`. Known specifics for
this section, from having built it already:

- **Visual treatment**: a real Accordion Figma design tends to render as a
  flat, divided FAQ-style list — a top/bottom border with a divider line
  between each item (`divide-y border-y`) — rather than TaylorUI's default
  per-item rounded "card" with its own background and hover state. Strip the
  card treatment unless the specific design you're given actually shows
  cards.
- **Icon**: check whether the design uses two distinct icon assets (a plus
  icon closed, a minus/different icon open) rather than a single icon that
  rotates. If so, that's a swap-two-icons implementation (toggle opacity/
  rotation between both, keyed off the disclosure's expanded `data-state`),
  not TaylorUI's default single rotating icon.
- **FAQ structured data**: when `isFaq` is on, render
  `getFaqStructuredData(items)` through `JsonLd`, as the project's
  `.claude/rules/structured-data.md` describes.
- **Numbered items**: if the design shows a running ordinal next to each
  item, render it from the array index (`${index + 1}.padStart(2, '0')`) and
  give it a color change tied to the open state via
  `group-data-[state=open]/accordion-header:text-<primary-token>` — this
  reads directly off the accordion header's own expanded state, no extra
  prop needed.
- **Wiring `allowsMultipleExpanded`** (if modelled): passes straight through
  to `<AccordionGroup allowsMultipleExpanded={allowsMultipleExpanded ?? false}>`
  — it's already a valid prop on the underlying react-aria `DisclosureGroup`.
- **Wiring `openByDefault`** (if modelled): collect the keys of items with
  `openByDefault` set and pass them as `defaultExpandedKeys` on
  `<AccordionGroup>` — but this only works if each `<Accordion>` also gets an
  explicit `id={item._key}` prop. React's `key` prop is invisible outside
  React's own reconciliation; react-aria's expanded-keys mechanism matches
  against `id`, not `key`, so without it `defaultExpandedKeys` and
  `allowsMultipleExpanded` silently do nothing.
- **Panel height animation**: if the copied `AccordionPanel` references a CSS
  variable like `--disclosure-panel-height` with no visible code setting it,
  that's react-aria-components' `DisclosurePanel` managing it internally —
  don't reimplement height measurement manually.

## Verifying

Same as `taylorui-component`'s general verification step: run it in the
browser, not just the type check and lint. Specifically worth checking for
Accordion: click through open/closed on more than one item, keyboard
operation (Enter/Space on the header, focus ring visible), confirm the
numbered index color-shifts on open if there is one, and confirm optional
fields render correctly when empty. If the section has `isFaq` or toggles like
`openByDefault`, patch a seeded test document's field via the Sanity MCP tools
and re-check, rather than assuming the wiring is correct from reading the code
alone.
