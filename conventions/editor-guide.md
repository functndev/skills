---
paths:
  - 'src/sanity/schemas/**'
  - 'src/sanity/structure.ts'
---

# Editor guide

Depends on: sanity-schemas

## Rules

- The editor guide for the client lives only in Productive, linked in `CLAUDE.md`. Read and edit it through the Productive connector. It opens with how the Studio works, then has one page per document type and section, with screenshots of what each controls on the site.
- Update it in the same change as anything editors notice:
  - a new section or document type
  - an added, renamed or removed field
  - new validation or limits
  - a change to what a field does on the site (e.g. links gaining a field)
- A new section or document type gets its own page, built like the existing ones, plus entries in the start page's lists. Put a `📸 **Screenshot:** …` caption where a screenshot belongs, for the team to fill in.
- Make targeted edits. Never replace a whole page body, because that deletes its screenshots.
- If `CLAUDE.md` has no guide yet, or the connector isn't available, tell the user at the end of the change what the guide needs.
- Write for the client's editors, not developers:
  - Use plain, short sentences.
  - Put the Studio's labels in bold.
  - Say what to do and what visitors will see.
- Cover accessibility and SEO through what a person experiences: alt text is what a screen reader reads aloud to a blind visitor; the search description is the text under the title in Google.
- When a rule would otherwise seem arbitrary (a limit, a required field, "don't do this"), give the reason in one clause.
- No developer vocabulary: no code names, field keys, file names, or terms like schema, query, component, render or structured data. Use a word only if the Studio shows it, and then explain it.

## Why

- Editors work from the guide, not the code. A guide that lags behind the Studio sends them support questions or wrong content.
