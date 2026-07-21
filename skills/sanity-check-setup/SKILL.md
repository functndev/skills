---
name: sanity-check-setup
description: >-
  Sets up demo content for a sanity-check (or sanity-check-derived) Next.js +
  Sanity project using the Sanity MCP. Use when the user asks to seed demo/test
  content, populate Studio after cloning sanity-check, run a starter setup, or
  replace the removed sanity:seed script. Requires the Sanity MCP
  (mcp.sanity.io) to be connected with write access to the target project.
---

# Sanity Check setup (demo seed via MCP)

Seeds the starter demo documents that used to live in `seed-data.ndjson`, via
Sanity MCP — not via a repo NDJSON or npm script.

## Prerequisites

1. **Sanity MCP connected** at `https://mcp.sanity.io` (Cursor: project
   `.cursor/mcp.json` or user MCP settings). Authenticate with OAuth when
   prompted.
2. Confirm auth: call `whoami`. If it fails, ask the user to authorize the
   Sanity MCP (or re-run `npx sanity@latest mcp configure`).
3. Resolve **project + dataset** from the app `.env`:
   `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`. Confirm with
   `list_datasets` if unsure which dataset to write to.
4. Prefer a deployed schema (`get_schema` / `npx sanity schema deploy`) so
   `create_documents` validates against current types.

## Seed flow (idempotent)

Use the payload in [`references/demo-seed.json`](references/demo-seed.json).

1. **Check existing IDs** with `query_documents` (raw perspective):

   ```
   *[_id in [
     "homePage", "intro-section", "features-section", "contact-section",
     "about-us", "contact-us",
     "facebook-link", "github-link", "linkedin-link", "settings"
   ]]{_id, _type}
   ```

2. **Create only missing docs** with `create_documents`, in this order:
   - sections (`intro-section`, `features-section`, `contact-section`)
   - pages + links + `homePage`
   - `settings` last (references the above)

3. **Publish** created drafts with `publish_documents` (MCP creates
   `drafts.*` by default).

4. Skip IDs that already exist unless the user explicitly asks to refresh
   (then `patch_documents` / recreate — ask first).

## Payload rules

- Internationalized arrays use **`language`** (`"en"` / `"de"`), not locale
  as `_key`. Keep a stable unique `_key` per item.
- Value `_type` names: `internationalizedArrayStringValue`,
  `internationalizedArraySlugValue`, `internationalizedArrayBlockSimpleValue`.
- `section.text.text` is portable text (array of blocks) per locale — never a
  plain string.
- Do not reintroduce an in-repo `seed-data.ndjson` or `sanity:seed` script.

## Out of scope (v1)

Project creation, CORS, media assets, llms settings — handle separately if
needed (`create_project`, `add_cors_origin`, etc.).

## After seeding

Tell the user to open Studio (`/studio`) and the site home (`/en`) to verify.
