# Changelog

One entry per version pushed to GitHub, covering everything since the previous pushed version. One short line per change; details live in README and the skills.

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
