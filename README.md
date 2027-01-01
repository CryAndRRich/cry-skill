# cry-skill

**A personal Claude Code plugin: working rules as skills, small MCP tools, and token savers, plugged into every project once.** The marketplace is `cryskill`, the plugin is `cry`.

## Layout

```
cry-skill/
├── .claude-plugin/
│   └── marketplace.json          marketplace manifest (marketplace cryskill)
├── plugins/
│   └── cry/                      the cry plugin
│       ├── .claude-plugin/
│       │   └── plugin.json       plugin manifest: name, version, author
│       ├── skills/               one folder per skill: SKILL.md, optional references/ loaded on demand
│       │   ├── cry-core/         rules for every task, how to write for people, and the table of which skill to load
│       │   ├── cry-code/         code style, cleanup, tests, code review
│       │   ├── cry-repo/         project layout, README and repo Markdown, publishing a repo
│       │   ├── cry-server/       GPU servers, run commands, long jobs, teardown
│       │   ├── cry-ml/           ML experiments, version plans, Kaggle and other competitions
│       │   ├── cry-research/     grilling plans, literature surveys, citations, writing, reviewing and submitting papers
│       │   ├── cry-report/       project reports (Vietnamese Markdown) and course reports (LaTeX)
│       │   ├── cry-visual/       slides, Canva, spreadsheets, charts, dashboards, Streamlit apps
│       │   ├── cry-web/          websites and web apps: design, UX, front-end code, checks
│       │   ├── cry-study/        tutoring lessons in LaTeX
│       │   ├── cry-subject/      course material, question banks, HTML quizzes, cheatsheets
│       │   ├── cry-hust/         offline HUST timetable planner; the web page is in app/
│       │   ├── cry-agent/        splitting work across subagents, fresh-eyes (goldfish) review, hand-off
│       │   └── cry-evolve/       folds LEARNINGS.md into the skills, mines old conversations, audits the skills
│       ├── mcp/
│       │   ├── server.py         cry-tools: the MCP tools
│       │   ├── scan.py           OCR of scanned PDFs and photos, page strips
│       │   └── ocr.swift         helper for the OCR built into macOS
│       ├── hooks/
│       │   ├── hooks.json        which hooks run: skill reminders, RTK compression of Bash output
│       │   └── skill_reminder.py tells Claude which skill to load
│       └── .mcp.json             MCP servers: cry-tools, codebase-memory
├── CHANGELOG.md                  one entry per version pushed to GitHub
└── LICENSE                       MIT
```

## Install

Clone the repo and add the marketplace from the local clone, not from the GitHub URL: the learnings inbox lives in the clone. Requires `uv` (runs `mcp/server.py`). Reading documents uses `poppler` (PDF), `pandoc` (Word), LibreOffice (PowerPoint) and openpyxl (Excel) when they are installed.

```bash
git clone https://github.com/CryAndRRich/cry-skill.git ~/cry-skill   # the clone the plugin reads from
claude plugin marketplace add ~/cry-skill                             # registers the marketplace `cryskill`
claude plugin install cry@cryskill                                    # installs and enables the plugin for every project
```

In a Claude Code terminal session the same works as `/plugin marketplace add ~/cry-skill` and `/plugin install cry@cryskill`. In the VS Code panel, send `/plugin` alone and use its dialog.

## Token savers

Third-party tools the plugin wires in. They are installed once per machine; each is optional and the plugin works without it.

```bash
brew install rtk-ai/tap/rtk-oss                                 # RTK, Apache-2.0 edition: the plugin's Bash hook runs commands through it
npm install -g pyright                                          # language server for the official pyright-lsp plugin
claude plugin install pyright-lsp@claude-plugins-official      # symbol navigation for Python
```

codebase-memory-mcp: download `codebase-memory-mcp-<os>-<arch>.tar.gz` from its GitHub releases and put the binary in `~/.local/bin`.

| Tool | What it saves |
|---|---|
| RTK | The hook in `hooks/hooks.json` rewrites known commands (`git status`, `pytest`, `ls`, ...) to `rtk ...`, which returns compact output. `rtk init -g` is not needed and nothing in `~/.claude/` changes; rtk may still print a "no hook installed" notice. Without `rtk` on PATH the hook does nothing. `rtk gain` shows the savings. |
| codebase-memory | Indexes a repo into `~/.cache/codebase-memory-mcp/` and answers structure, caller and search queries instead of whole-file reads. Writes nothing into the repo. |
| pyright-lsp | Go to definition, references and type errors without reading files. |
| read_scan, crop_scan | Own tools in cry-tools. `read_scan` turns a scanned PDF or a photo into text on your machine, with the OCR built into macOS (needs the Xcode command line tools; the first call compiles a helper) or with `tesseract` elsewhere; PDFs also need `poppler`. `crop_scan` (macOS) cuts out one strip, so Claude looks at a formula or table and not at the whole page. Text is kept in `~/.cache/cry-tools/scans/`, delete it any time. |

## Skill reminders

Claude decides by itself when to open a skill and sometimes misses one. `hooks/skill_reminder.py` adds a short reminder at the start of a session (also after `/clear`, `/compact` and resume), and when a prompt mentions a skill's topic, such as "slide" or "server". The keywords are in `TOPICS`. It needs `python3`, and does nothing without it.

## Learnings inbox

Each user grows their own copy of the skills:

1. In any project, when a rule is worth keeping, say "ghi lại" or "log learning". Claude calls `log_learning`, which appends to `LEARNINGS.md` at the root of the clone. The file is git-ignored, so it stays private and never conflicts with upstream pulls.
2. Now and then, open Claude Code in the clone and say "cập nhật skill" or "update skills from learnings". The `cry-evolve` skill walks through the entries one group at a time and writes only what is approved.
3. Update the marketplace (`claude plugin marketplace update cryskill`) so every session picks up the new rules.

At the end of a session, "reflect" makes Claude list the corrections it got and log only the ones you pick. To find rules that were never logged, say "ruminate" (mines past conversations); to check the skills themselves, say "audit skill".

If the clone is not found automatically, set `CRY_REPO` to its path in `plugins/cry/.mcp.json`.

## HUST timetable planner (cry-hust)

A single page that plans a HUST semester timetable on your machine: no server, no network, no install. The timetable file never leaves the browser.

- Open it by asking Claude "mở xếp lịch" (or "xếp thời khoá biểu"), or open `plugins/cry/skills/cry-hust/app/index.html` directly.
- Pick the school's timetable file (.xlsx, or .csv; an ANSI-saved CSV works but course names lose their accents, so prefer the .xlsx or a "CSV UTF-8" export).
- Add courses one by one, or paste a registration table or any text with course codes into the search box or "Dán danh sách".

| Step | What the page does |
|---|---|
| Constraints | half-days off, earliest start and latest end, programme (CT CHUẨN, ELITECH, ...), hide closed / unopened / full classes |
| Search | every conflict-free combination, up to 200,000; LT + BT pairs, required TN/TH, teaching weeks (alternate-week classes do not clash) |
| Ranking | fewest days on campus, most half-days off, fewest gaps, earliest finish, latest start, least morning or afternoon time |
| No result | names the course with no class left and why, or the two courses that always clash |
| Manual choice | untick or pin classes per course; swap a class from a list; press and drag a block onto a green drop zone |
| Output | registration codes (copy gives code and course name per line), saved plans, PNG image, .ics calendar for Google Calendar or Outlook |

The last file, chosen courses and settings stay in the browser for the next visit.

## Extending

| Change | Where |
|---|---|
| New skill | `plugins/cry/skills/<name>/SKILL.md`, its keywords in `TOPICS` (`plugins/cry/hooks/skill_reminder.py`), a row in the skill table of `cry-core` |
| New MCP tool | a function decorated with `@mcp.tool()` in `plugins/cry/mcp/server.py` |
| Folders scanned by cry-tools | `CRY_SCAN_ROOTS` in `plugins/cry/.mcp.json`, several separated by `:` |

After any change: bump `version` in `plugins/cry/.claude-plugin/plugin.json`, update the top entry of `CHANGELOG.md`, and update the marketplace.

## Credits

- The fresh-eyes review in `cry-agent` is adapted from the Elephant-Goldfish Model (github.com/google/elephant-goldfish-model, Apache-2.0); rewritten, no text copied.
- The rules for reading the web in `cry-core/references/web-reading.md` are adapted from Agent Reach (github.com/Panniantong/Agent-Reach, MIT); the tool itself is not used.
- The grilling rounds in `cry-research` are adapted from grill-me (github.com/mattpocock/skills, MIT); rewritten, no text copied.
- Reflecting, mining old conversations and auditing the skills (`cry-core`, `cry-evolve`), and the delegation rules in `cry-agent`, adapt ideas from brainmaxxing (github.com/poteto/brainmaxxing, MIT); rewritten, no text copied.
- Code-style and review rules adapted from Ponytail (github.com/DietrichGebert/ponytail, MIT).
- Several checks in `cry-research` were inspired by academic-research-skills (github.com/Imbad0202/academic-research-skills, CC BY-NC 4.0); no text was taken.
- The three data stages in the `cry-repo` layouts come from Cookiecutter Data Science (github.com/drivendataorg/cookiecutter-data-science, MIT); its template is not used.
- `cry-web` adapts rules from Anthropic's frontend-design skill (github.com/anthropics/skills, Apache-2.0), Vercel Web Interface Guidelines (github.com/vercel-labs/web-interface-guidelines, MIT) and React best practices (github.com/vercel-labs/agent-skills, MIT), Impeccable (github.com/pbakaus/impeccable, Apache-2.0), web-quality-skills (github.com/addyosmani/web-quality-skills, MIT) and Emil Kowalski's skills (github.com/emilkowalski/skills, MIT).
- The habits to avoid in `cry-core/references/writing.md` and in `cry-web` were collected from Wikipedia's "Signs of AI writing" (en.wikipedia.org, CC BY-SA 4.0), Adrian Krebs's design-pattern count (adriankrebs.ch/blog/design-slop), "LLM UI Smells" (gist by birep, public domain) and FindSkill's list for Vietnamese (findskill.ai); rewritten, no text copied.
- Bundled: SheetJS Community Edition (github.com/SheetJS/sheetjs, Apache-2.0) in `cry-hust/app/vendor/`, licence alongside it. The planner's feature set was inspired by tkb-hust (hungitb.github.io/tkb-hust); no code was taken.
- Used as installed tools, not copied: RTK (github.com/rtk-ai/rtk, Apache-2.0 OSS edition), codebase-memory-mcp (github.com/DeusData/codebase-memory-mcp, MIT), pyright-lsp (github.com/anthropics/claude-plugins-official).

## License

MIT, see `LICENSE`.
