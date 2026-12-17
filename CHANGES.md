# Changes

What changed for projects, newest first. `/functn:upgrade` reads the entries added since a project's recorded commit, so every PR that changes what projects get (conventions, reference code, procedures, scripts) adds an entry here. Changes to the plugin skills alone don't need one; they reach everyone automatically.

Each entry:

```markdown
## YYYY-MM-DD: Short title

- **Affects:** the topics, procedures or scripts
- **Existing code:** no change needed | what to change, and how to find it
- **Security:** only if it is a security fix; projects should upgrade soon

One or two sentences on what changed and why.
```

## 2026-12-16: First version

- **Affects:** everything
- **Existing code:** no change needed. Projects set up before this repo are adopted with `/functn:upgrade`, which walks through each topic.

The conventions, reference code, procedures and the `vercel-env` tool, extracted from wien-ticket-b2b and lieblingsleiberl and tested in three setup runs. Projects set up from this commit on record it in `.claude/functn.json`.
