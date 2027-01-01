# Changelog

One entry per version pushed to GitHub, covering everything since the previous pushed version. One short line per change; details live in README and the skills.

## 0.8.13

- Folded 15 learnings into the skills and trimmed them; long sections moved to `references/`.
- Added `cry-agent`: splitting work across subagents, fresh-eyes review (from Google's EGM), hand-off.
- `cry-research`: grilling rounds for every plan, survey and proposal (from grill-me).
- `cry-core`: web-reading rules (from Agent Reach); reflect step. `cry-evolve`: mining old conversations, skill audits (from brainmaxxing).

## 0.8.8

- Added `cry-web`: planning, visual design, UX, engineering and checks for websites and web apps.
- `cry-core`: new `references/writing.md`, how to write for people and avoid machine-sounding text; Vietnam time everywhere.
- 40 learnings folded in with `cry-evolve`: version planning (`cry-ml/references/planning.md`), experiment design, shared GPUs, long jobs, slides and Canva.
- `tests/` is now git-ignored in shared repos too, unless CI runs them; README trees go down to file level.
- Removed the MarkItDown MCP: documents are read with `pdftotext`, `pandoc`, openpyxl and LibreOffice.
- Skill reminder: more keywords, and messages from agents and the system no longer trigger it.

## 0.8.3

- Split `cry-core` into `cry-code`, `cry-repo` (replaces `cry-readme`), `cry-server`, `cry-report` and `cry-visual`; `cry-core` keeps the safety rules and a table of which skill to load.
- Added `cry-research`: surveys, citations, paper results, writing, review and submission.
- A direct instruction from the user now outranks every rule, short of serious harm.
- `cry-repo`: three repo layouts.
- cry-tools: `read_scan` and `crop_scan`, local OCR of scanned PDFs and photos.
- Hook that reminds Claude which skill to load.
- 31 learnings folded in with `cry-evolve` (PDF tables, guard checks, shared GPUs, porting baselines, apps, publishing a repo, LaTeX and Canva).

## 0.7.6

- Added `cry-hust`: offline HUST timetable planner (search, ranking, pin, drag-to-swap, bulk paste, PNG and .ics export).
- Added SheetJS (Apache-2.0) in `cry-hust/app/vendor/`.
- Added `CHANGELOG.md`.
- cry-core: rule 1.2 allows Vietnamese UI text in `cry-hust`; section 10 points to it.
- cry-core: Canva token-saving rules in `references/visual-style.md`.
- README: planner section, layout and credits updated.

## 0.6.1

- First public version: skills `cry-core`, `cry-ml`, `cry-readme`, `cry-study`, `cry-subject`, `cry-evolve`.
- cry-tools MCP (`list_claude_projects`, `read_claude_file`, `debt_ledger`, `log_learning`), MarkItDown and codebase-memory MCPs, RTK hook.
