# Local development: `bun run env:pull` writes .env.local from this file.
# References point into the project's 1Password item; see
# docs/environment-variables.md. Per-developer values go in
# .env.development.local (see .env.development.local.example).
# Per project: replace <vault>, <client> and <project>.

# ---- Sanity ----
NEXT_PUBLIC_SANITY_PROJECT_ID=op://<vault>/<client> - <project>/shared/NEXT_PUBLIC_SANITY_PROJECT_ID
NEXT_PUBLIC_SANITY_DATASET=op://<vault>/<client> - <project>/shared/NEXT_PUBLIC_SANITY_DATASET
NEXT_PUBLIC_SANITY_API_VERSION=op://<vault>/<client> - <project>/shared/NEXT_PUBLIC_SANITY_API_VERSION
SANITY_API_TOKEN=op://<vault>/<client> - <project>/shared/SANITY_API_TOKEN
SANITY_REVALIDATE_SECRET=op://<vault>/<client> - <project>/shared/SANITY_REVALIDATE_SECRET
