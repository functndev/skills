---
name: section-accordion
description: Add an Accordion (expandable FAQ-style list) page section to the site, end to end — the Sanity data model and the TaylorUI-backed UI. Use this whenever the user asks to add, build, or set up an Accordion section, an FAQ section, or an expandable-questions section, especially alongside a Figma link. This is a specialization of the general `sanity-section-from-figma` and `taylorui-component` skills — read those for the underlying mechanics (Figma analysis, AGENTS.md checklist, TaylorUI copy steps); this file only captures what's specific to Accordion — the exact field shape already validated once in this project, and the design/behavior decisions that came out of building it the first time.
---

# Accordion section

This is a two-phase job, same as any section: data model, then UI. Both
phases below assume you've read `sanity-section-from-figma` and
`taylorui-component` respectively — this file adds only the Accordion-specific
answers on top of those general workflows, so you're not re-deriving them
from scratch every time.

## Phase 1: data model

Follow `sanity-section-from-figma`'s workflow (analyse the Figma link if one
is given, present the plan, get agreement, build via `AGENTS.md`'s
checklist). The field shape below is already validated against a real
Accordion Figma design — treat it as the starting proposal to present, not
something to blindly apply without checking the new Figma link still matches
it (a different Accordion design might genuinely need something different,
e.g. multiple links per item, or no per-item image at all).

**Section — `section.accordion`:**

| Field                    | Type                                     | Notes                                                                                                       |
| ------------------------ | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `name`                   | `string`                                 | Internal name                                                                                               |
| `heading`                | `internationalizedArrayString`, required | Sits above the list                                                                                         |
| `description`            | `internationalizedArrayText`, optional   | Intro copy below the heading — plain text, not rich text, unless the design clearly shows inline formatting |
| `items`                  | array of `accordionItem`                 | The entries                                                                                                 |
| `allowsMultipleExpanded` | `boolean`, default `false`               | Whether more than one item can be open at once                                                              |

**Item — `accordionItem` (object, reused across sections if more than one
Accordion-shaped section exists):**

| Field           | Type                                     | Notes                                                                                                                                                                                                                                         |
| --------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`         | `internationalizedArrayString`, required | The clickable question/headline                                                                                                                                                                                                               |
| `text`          | `internationalizedArrayText`, optional   | Body copy — plain text by default, same rich-vs-plain check as the section description                                                                                                                                                        |
| `media`         | `reference → media.image`, optional      | Image-only unless the design shows a video variant too                                                                                                                                                                                        |
| `link`          | `reference → link`, optional, singular   | Watch for this specifically — a design annotation saying "buttons" (plural) at the section level usually still means one optional link _per item_, not an array. Verify against the actual component instance before modeling it as an array. |
| `openByDefault` | `boolean`, default `false`               | Whether this item starts expanded                                                                                                                                                                                                             |

Don't add a stored `number`/`order` field for a visible `01`, `02`... ordinal
next to each item — that's a computed value derived from array position in
the UI, not editorial content, unless there's a concrete reason (custom
numbering, skipping numbers) an editor would need to override it.

Naming: reuse `section.accordion` / `accordionItem` / `accordionPartial` /
`accordionItemPartial` as-is when adding this fresh — consistent naming
across projects adopting this skill is more useful than a project-specific
variation with no real reason behind it.

## Phase 2: UI

Follow `taylorui-component`'s Flow B (pulling in a section template). Source:
`components/accordion` (the primitive) and `sections/accordion` (the
template), both from `github.com/functndev/taylorui`. Known specifics for
this section, from having built it once already:

-   **Visual treatment**: a real Accordion Figma design tends to render as a
    flat, divided FAQ-style list — a top/bottom border with a divider line
    between each item (`divide-y border-y`) — rather than TaylorUI's default
    per-item rounded "card" with its own background and hover state. Strip the
    card treatment unless the specific design you're given actually shows
    cards.
-   **Icon**: check whether the design uses two distinct icon assets (a plus
    icon closed, a minus/different icon open) rather than a single icon that
    rotates. If so, that's a swap-two-icons implementation (toggle opacity/
    rotation between both, keyed off the disclosure's expanded `data-state`),
    not TaylorUI's default single rotating add-circle icon.
-   **Numbered items**: if the design shows a running ordinal next to each
    item, render it from the array index (`${index + 1}.padStart(2, '0')`) and
    give it a color change tied to the open state via
    `group-data-[state=open]/accordion-header:text-<primary-token>` — this
    reads directly off the accordion header's own expanded state, no extra
    prop needed.
-   **Wiring `allowsMultipleExpanded`**: passes straight through to
    `<AccordionGroup allowsMultipleExpanded={section.allowsMultipleExpanded ??
false}>` — it's already a valid prop on the underlying react-aria
    `DisclosureGroup`, nothing extra to add to the component wrapper.
-   **Wiring `openByDefault`**: collect the keys of items with `openByDefault`
    set and pass as `defaultExpandedKeys` on `<AccordionGroup>` — but this only
    works if each `<Accordion>` also gets an explicit `id={item._key}` prop.
    React's `key` prop is invisible outside React's own reconciliation;
    react-aria's expanded-keys mechanism matches against `id`, not `key`, so
    without it `defaultExpandedKeys`/`allowsMultipleExpanded` silently do
    nothing.
-   **Panel height animation**: if the copied `AccordionPanel` references a CSS
    variable like `--disclosure-panel-height` with no visible code setting it,
    that's react-aria-components' `DisclosurePanel` managing it internally —
    don't reimplement height measurement manually.

## Verifying

Same as `taylorui-component`'s general verification step: run it in the
browser, not just typecheck/lint. Specifically worth checking for Accordion:
click through open/closed on more than one item, confirm the numbered index
color-shifts on open, confirm an item with no image/no link still renders
correctly (these are both optional per the schema above), and check
`allowsMultipleExpanded`/`openByDefault` actually behave as toggled if you're
testing them (patch a seeded test document's field via the Sanity MCP tools
and re-check, rather than assuming the wiring is correct from reading the
code alone).
