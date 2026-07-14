# Seeding example data for a new section

Only do this after the schema is built and verified, and only if the user
opted in when asked.

## 1. Find the right project and dataset

Read `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` from
`.env` — that's what the running app actually queries against. Call
`list_datasets` to see what else exists (e.g. a migration/test dataset) before
assuming `.env`'s dataset is the only or safest option. If there's any doubt
about which dataset the user wants seeded, ask — writing to the wrong dataset
is easy to do and mildly annoying to clean up.

## 2. Reuse before creating

Query for existing content that already fits the theme before creating new
documents — most projects accumulate a decent library of `media.image` and
`link` documents over time (testimonial photos, footer/social links, sample
pages) that are perfectly good seed fodder:

```
*[_type == "media.image"]{_id, name, "alt": altText[0].value}
*[_type == "link"]{_id, name, externalUrl, "internalSlug": internalLink->slug[0].value.current}
*[_type == "page"]{_id, "slug": slug[0].value.current, name}
```

Only create a new `link`/`media.image` document when nothing existing fits —
e.g. no internal link points at the specific page you need for a variation.

## 3. Match the internationalized-array document shape exactly

Internationalized fields aren't stored as plain strings — they're an array of
per-language value objects. The value's `_type` follows the pattern
`internationalizedArray<FieldType>Value` (confirmed against
`sanity-plugin-internationalized-array`'s `createValueSchemaTypeName`, which
returns `` `${schemaType.name}Value` ``):

```json
"heading": [
  { "_key": "en", "_type": "internationalizedArrayStringValue", "value": "..." }
]
"description": [
  { "_key": "en", "_type": "internationalizedArrayTextValue", "value": "..." }
]
```

Only an `en` entry is required for test data (the app falls back to `en` per
`getFallbackLocale`) — you don't need every supported locale populated.

References (media, link, or any other `reference` field) are plain reference
objects, not internationalized:

```json
"media": { "_type": "reference", "_ref": "<media.image _id>" }
"link": { "_type": "reference", "_ref": "<link _id>" }
```

Array items need a `_key` in addition to `_type`:

```json
"items": [
  { "_key": "item-1", "_type": "myItemObjectName", "title": [...], "text": [...] }
]
```

If a field type isn't covered above, check `src/sanity/i18n.ts`'s
`fieldTypes` list for what's registered, and verify the exact value-type name
against an existing document of that shape via `query_documents` (raw
perspective) rather than assuming.

## 4. Cover the variation matrix, not one flat example

Look at what's actually optional/variable in the schema you just built (image
present/absent, link present/absent, internal vs. external link, etc.) and
make sure the seeded items collectively exercise each meaningful combination —
this is what makes the seed data useful for checking the UI later covers every
case. For an accordion-style item schema with optional image and optional
link, a reasonable spread across two example sections (4 items each) is:

| Item | Image | Link     |
| ---- | ----- | -------- |
| 1    | —     | —        |
| 2    | ✓     | internal |
| 3    | ✓     | —        |
| 4    | —     | external |

Don't just duplicate the same combination across every item for volume's sake.

## 5. Theme the content

Base the copy on the project's real subject matter — check `AGENTS.md` /
`CLAUDE.md` and skim a few existing document titles/bodies for tone and
domain. If the theme genuinely isn't inferable, ask the user rather than
writing generic lorem-ipsum-style placeholder copy — themed content is much
more useful for spotting layout problems (e.g. text overflow with realistic
sentence lengths) than placeholder text is.

## 6. Create, then publish

`create_documents` creates drafts by default (`drafts.<id>` prefix). Drafts
aren't returned by the app's normal (published-perspective) queries, so after
creating, call `publish_documents` on the resulting draft ids to make the
content actually queryable by the running site. If you patch an already-
published document afterwards (e.g. to add a link to an existing seed item),
the patch lands on its draft copy — publish again to push the change live.

Summarize what got created (document ids, and which variation each item
covers) so the user can find and tweak them in Studio afterwards.
