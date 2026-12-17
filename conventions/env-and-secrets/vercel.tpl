# What every Vercel environment (production and preview) gets. Synced by
# `bun run env:vercel`; vercel.production.tpl and vercel.preview.tpl override
# it key by key and add keys. See docs/environment-variables.md.
# Per project: replace <vault>, <client> and <project>.

# ---- Sanity ----
NEXT_PUBLIC_SANITY_PROJECT_ID=op://<vault>/<client> - <project>/shared/NEXT_PUBLIC_SANITY_PROJECT_ID
NEXT_PUBLIC_SANITY_DATASET=op://<vault>/<client> - <project>/shared/NEXT_PUBLIC_SANITY_DATASET
NEXT_PUBLIC_SANITY_API_VERSION=op://<vault>/<client> - <project>/shared/NEXT_PUBLIC_SANITY_API_VERSION
SANITY_API_TOKEN=op://<vault>/<client> - <project>/shared/SANITY_API_TOKEN
SANITY_REVALIDATE_SECRET=op://<vault>/<client> - <project>/shared/SANITY_REVALIDATE_SECRET
