---
name: cry-readme
description: The user's conventions for writing or updating a repo README and for reorganising a repo's folder structure. Use whenever a README is created, rewritten or must change after a code change, and whenever files or folders are moved or the layout is redesigned.
---

# cry-readme

Defaults. A project's CLAUDE.md or a direct instruction from the user overrides any of them. Folder layout rules live in cry-core section 6.

## Writing a README

- H1 is the bare repo name. Then 1-3 sentences: what it is and the main result; a bold one-line lead is fine. No badges, no emoji.
- Language: English for public repos and repos tied to a paper. Vietnamese is allowed for internal repos. Code and identifiers are always English.
- Section order: lead, data and layout, setup and run, one section per module or result, data rules and limitations, License.
- License is the last section, one line: "MIT, see `LICENSE`." Add one sentence on the data licence when data is involved.
- Layout: a fenced tree drawn with `├──`, `└──` and `│`, rooted at the repo name, folders ending in `/`. Give entries an aligned one-line comment saying their role where it helps; an entry without one is fine.
- Commands: one ```bash block, one command per line, each with an inline `#` comment saying what it does or where its output goes. Before it, state the Python version and "run from the repo root".
- Say what is not in git (data, results, weights, secrets, tests), where it lives and how to get it.
- Tables over prose for mappings and results. Real numbers from actual runs, never invented, with dates. No padding sections, no reference list, no Citation or BibTeX section.
- Length follows scope: about 10 lines for a small repo, a full manual for a large one.
- One `README.md` per repo, at the root: no per-package READMEs. Other Markdown files are allowed.
- Describe the current state only, no changelog. A change that alters layout, commands or results updates the README in the same change.

## Reorganising a repo

1. Propose the new tree with an `old -> new` table; wait for the user's yes. Renaming any user file needs that yes.
2. Move with `git mv`, fix imports and paths, run the tests.
3. Update the README.
