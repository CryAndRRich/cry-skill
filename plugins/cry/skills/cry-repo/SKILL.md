---
name: cry-repo
description: The user's rules for the folder structure of projects and repos, for READMEs and every other Markdown file inside a repo, and for publishing a finished repo. Use before creating a project or repo, adding or moving folders, naming files, editing .gitignore, writing or rewriting any repo Markdown file, whenever a code change makes one outdated, and when cleaning up a repo to publish ("tạo dự án", "cấu trúc thư mục", "viết README", "sắp xếp lại repo").
---

# cry-repo

Defaults. A project's CLAUDE.md or a direct instruction from the user overrides any of them. Publishing a finished repo with a clean history, or stripping docstrings and comments from a repo: references/repo-publish.md.

## Layout

- Project = parent folder holding `CLAUDE.md`, `docs/` and the repo folder, plus as needed `refs/`, `paper/`, `slides/`, `output/`, `log/`. Everything outside the repo is unversioned. Code never sits directly in the parent: for a new project, create the parent, then clone or `git init` the repo as a subfolder. Course and tutoring folders have no repo and follow the `cry-subject` and `cry-study` skills instead.
- Repo top level holds only what is needed: the package (`src/` or a named package), `notebooks/`, `scripts/`, `tests/`, `configs/`, `data/`, `weights/`, `requirements*`, `LICENSE`, `README.md`. Layouts for an ML or research repo, a data analysis with an app, and a web repo: references/layouts.md.
- Trained weights go in `weights/`, never `checkpoints/`. Run outputs go in `results/` or `../output/<package>/<run>/`. No loose files at the repo root.
- `.gitignore` grouped, one comment per reason. Always ignore data, weights, results and logs, `.env` (keep `.env.example`), secrets, venvs, caches, `.DS_Store`. Anchor at the root (`/data/`) so package subfolders named `data` are not swallowed.
- `tests/` is git-ignored (never on GitHub), in shared group repos too, but goes to the servers so tests run there; copy it with the server sync, after the user confirms like any sync. Exception: a repo whose CI runs the tests keeps `tests/` in git.
- When a folder becomes ignored, remove in the same change what a fresh clone can no longer use: its line in the README layout, its commands, and packages in requirements that only it needs.
- Folder names: lowercase, no number prefixes (`eda/`, not `1_EDA/`). No empty folders. No nested folders with near-identical names.
- `notebooks/` holds only `.ipynb`. A repo has exactly one `README.md`, at the root (no per-package READMEs); other Markdown files are allowed.
- CLAUDE.md, memory and anything Claude-related live in the parent folder, never inside a code repo.
- Public repos contain no internal codes (B3.3, RQ1, T1.4), no references to internal docs (PLAN, "section x.y"), and no mention of Claude or AI in code or comments.
- Doc file names are UPPER_SNAKE_CASE inside `docs/`.
- Reference repos go in `refs/`: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1`, inspect, keep only code, README and small configs, delete data, weights and other heavy files, then `chmod -R a-w`. Never edit, build or run code there.

## Writing a README

- Other Markdown files in a repo follow the same conventions (layout tree, commands block, "not in git" note, tables over prose, real numbers with dates). Only the lead, section order and License rules are README-only. A `CHANGELOG.md` keeps its own format.
- H1 is the bare repo name. Then 1-3 sentences: what it is and the main result; a bold one-line lead is fine. No badges, no emoji.
- Language: English for public repos and repos tied to a paper. Vietnamese is allowed for internal repos. Code and identifiers are always English.
- Section order: lead, data and layout, setup and run, one section per module or result, data rules and limitations, License.
- License is the last section, one line: "MIT, see `LICENSE`." Add one sentence on the data licence when data is involved.
- Layout: a fenced tree drawn with `├──`, `└──` and `│`, rooted at the repo name, folders ending in `/`. Go down to file level, at most 4 levels below the root, with an aligned one-line role for each entry. When the files of a folder have similar names or repeat from folder to folder, stop at the folder above. Leave out `.gitignore`, the README itself, empty `__init__.py` files and git-ignored folders. Compare the tree with `git ls-files` before handing over. These box characters are the only typographic non-ASCII allowed in the file; the ASCII rule and its check command are in `cry-code`.
- Commands: one ```bash block, one command per line, each with an inline `#` comment saying what it does or where its output goes. Before it, state the Python version and "run from the repo root".
- Say what is not in git (data, results, weights, secrets, tests), where it lives and how to get it.
- Tables over prose for mappings and results. Real numbers from actual runs, never invented, with dates. No padding sections, no reference list, no Citation or BibTeX section.
- Length follows scope: about 10 lines for a small repo, a full manual for a large one.
- Prose: full ordinary sentences, one paragraph per line with no hard wraps. No "we" or "our" when the project has one author. Give the reason for a requirement, and state a tested environment as a fact, not an obligation ("tested on Linux", not "you need Linux").
- Public course-project repo: the H1 is a descriptive title, not the bare repo name. No member table, student IDs or supervisor. No sentences listing what is not in git or which code is missing; a step that downloads data goes in the commands block.
- Describe the current state only, no changelog. A change that alters layout, commands or results updates the README in the same change.

## Reorganising a repo

1. Propose the new tree with an `old -> new` table; wait for the user's yes. Renaming any user file needs that yes.
2. Move with `git mv`, fix imports and paths, run the tests.
3. Update the README.
