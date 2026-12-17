---
name: upgrade
description: Upgrades a functn project's conventions (.claude/rules and reference code), procedures (.claude/skills) and scripts (scripts/) from the commit of functndev/skills it was set up from to a newer one, merging with the project's own changes, and plans the code changes the new rules require. With `status`, only reports how the project and upstream differ. Use when the user asks to upgrade, update, sync or check the alignment of the project's conventions, or to roll out a fix from functndev/skills.
disable-model-invocation: true
---

# Upgrade a project

A project owns its copy of our conventions, procedures and scripts, and may have changed them. Every local change is either an improvement meant for all projects (it belongs upstream, as a PR to `functndev/skills`) or a deliberate deviation of this project (recorded under `exceptions` in `.claude/functn.json`). An upgrade brings in what changed in `functndev/skills` since the project's recorded commit, keeps the project's own changes, and then brings the code in line with the new rules.

**`/functn:upgrade status`** runs steps 1 and 2 and the comparison below, then reports and stops. It changes nothing and doesn't need a clean working tree. A full upgrade starts with the same comparison.

Don't commit; the user commits. For a full upgrade, start from a clean working tree, so the upgrade is a diff of its own. If the tree isn't clean, ask the user to commit or stash first.

## 1. Find the starting point

Read `.claude/functn.json` (`commit`, `conventions`, `procedures`, `scripts`, `exceptions`). Each exception names a path or a topic, a reason and the commit it was recorded at:

```json
"exceptions": [
  { "path": "src/lib/media/sanity-image.ts", "reason": "Images come from Cloudinary, not Sanity", "since": "<sha>" }
]
```

If it's missing, the project predates the setup skill. Ask the user whether they know which commit its rules were copied from. If nobody knows, do an adoption instead of a merge:

- Compare each project rule file with the current version.
- Walk the user through the differences one topic at a time.
- Write `.claude/functn.json` at the end.

## 2. Get the changes

```bash
git clone --quiet https://github.com/functndev/skills.git <scratchpad>/functn-skills
cd <scratchpad>/functn-skills
git diff <commit>..<target> -- CHANGES.md
git log --reverse --format='%h %s' <commit>..<target> -- conventions procedures scripts
```

The entries added to `CHANGES.md` are the changelog: what changed for projects, whether existing code has to change, and which changes are security fixes. They drive step 4. If a commit in the log changed conventions, procedures or scripts without an entry, read its message and diff instead, and mention in the report that the entry is missing.

The target is `HEAD`, unless the user names a commit (e.g. for a single security fix).

### Compare

For every copied file (rule files, reference code at its project path, procedures, scripts), compare three versions: the one at the recorded commit (`git -C <clone> show <commit>:<path>`), the project's, and the target's. Sort what you find:

- **Changed upstream only:** what the upgrade brings in.
- **Changed locally, and the target has the same change:** already upstream; aligns on upgrade.
- **Changed locally, covered by an exception:** leave it, and mention the exception's reason.
- **Changed locally, neither upstream nor an exception:** ask the user which it is. An improvement for every project: suggest proposing it upstream (until the `propose` skill exists: a PR to `functndev/skills` with the diff and a "Why"). A deliberate deviation: add it to `exceptions` with the reason. Accidental drift: offer to revert it.

For `status`, report these groups (paths and a one-line summary each) and stop. If nothing changed upstream and nothing locally, say the project is up to date and aligned, and stop.

## 3. Merge the rules, procedures and scripts

For each file that changed upstream:

- **In the project:** three-way merge, keeping the project's edits.

  ```bash
  git -C <clone> show <commit>:conventions/<topic>.md > <scratchpad>/base.md
  git -C <clone> show <target>:conventions/<topic>.md > <scratchpad>/theirs.md
  git merge-file .claude/rules/<topic>.md <scratchpad>/base.md <scratchpad>/theirs.md
  ```

  Procedures and scripts work the same way, file by file: `procedures/<name>/` into `.claude/skills/<name>/`, and `scripts/<name>/` into the project's `scripts/<name>/` (skipping `*.test.ts` and `fixtures.ts`). Scripts are only tested upstream, so a local script change that isn't an exception should be proposed upstream soon. Resolve conflicts with the user. Show both sides and say which one you'd keep and why.

- **Exceptions:** don't bring upstream changes into a path or topic under `exceptions`. Mention each such upstream change, so the user can decide whether the exception still holds.
- **Reference code** (`conventions/<topic>/**` other than the `.md`): the project adopted it at setup and owns it, so don't merge it. For each changed file, show the upstream diff and propose the same change in the project's version of that file (at the same path, or wherever the project moved it). This goes into the plan in step 4.
- **New upstream:** a new topic, procedure or tool. Explain it and ask whether it applies. If it does, copy it in; for a topic, also make sure its index line is in `core.md`.
- **Deleted or renamed upstream:** propose the same change, unless the project has edited the file.
- **Left out at setup:** a topic not in `conventions` was left out on purpose. Skip it, and its index line in `core.md`, unless the user wants it now.

Afterwards, the index in `core.md` must list exactly the topic files in `.claude/rules/`.

## 4. Plan the code changes

Go through the new `CHANGES.md` entries from step 2, oldest first. For each one whose "Existing code" says something has to change, or whose rule diff clearly makes current code wrong:

- Find the affected code (grep for the names in the old and new rule).
- Describe the change.

Present the full plan grouped by topic, and mark security fixes. Wait for the user's go-ahead. They may pick only some topics. Then make the changes, reading the merged rules first.

If the user skips a code change, the rule and the code now disagree. Add it to `exceptions` with the reason, and record it under "Project-specific rules" in `CLAUDE.md` (e.g. "Images still use `next/image` directly; migrate to `SanityImage` when touched"), so agents don't follow the new rule half-way.

## 5. Finish

- Update `commit`, `conventions`, `procedures`, `scripts` and `exceptions` in `.claude/functn.json`. Drop exceptions the user resolved.
- Run the checks from `core.md` (format, lint, types), `bun test` and `bun run build`.
- Report:
  - The commit range.
  - Which rules changed and which conflicts you resolved how.
  - The code changes you made and the ones that were skipped.
  - Local changes still to propose upstream, and the exceptions now recorded.
  - Anything the user has to do outside the code, such as a new 1Password field or a Vercel setting.
