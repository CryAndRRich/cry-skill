# cry-skill

**A personal Claude Code plugin: working rules as skills, small MCP tools, and token savers, plugged into every project once.** The marketplace is `cryskill`, the plugin is `cry`.

## Layout

```
cry-skill/
├── .claude-plugin/               marketplace manifest (marketplace cryskill)
├── plugins/                      plugins in this marketplace
│   └── cry/                      the cry plugin
│       ├── .claude-plugin/       plugin manifest: name, version, author
│       ├── skills/               one folder per skill: SKILL.md, optional references/ loaded on demand
│       │   ├── cry-core/         rules for every task; references/: reports, servers, code review, visual style
│       │   ├── cry-ml/           ML experiments, Kaggle and other competitions, GPU runs
│       │   ├── cry-readme/       README writing and repo reorganisation
│       │   ├── cry-study/        tutoring lessons in LaTeX
│       │   ├── cry-subject/      course material, question banks, HTML quizzes, cheatsheets
│       │   └── cry-evolve/       folds LEARNINGS.md into the skills, one approved group at a time
│       ├── mcp/                  server.py: cry-tools (list_claude_projects, read_claude_file, debt_ledger, log_learning)
│       ├── hooks/                hooks.json: RTK compression of Bash output
│       └── .mcp.json             MCP servers: cry-tools, markitdown, codebase-memory
├── .gitignore                    ignores LEARNINGS.md and OS and tool caches
├── LEARNINGS.md                  local only, git-ignored: the learnings inbox, created on first write
├── LICENSE                       MIT
└── README.md                     this file
```

## Install

Clone the repo and add the marketplace from the local clone, not from the GitHub URL: the learnings inbox lives in the clone. Requires `uv` (runs `mcp/server.py` and `uvx markitdown-mcp`).

```bash
git clone https://github.com/CryAndRRich/cry-skill.git ~/cry-skill   # the clone the plugin reads from
claude plugin marketplace add ~/cry-skill                             # registers the marketplace `cryskill`
claude plugin install cry@cryskill                                    # installs and enables the plugin for every project
```

In a Claude Code terminal session the same works as `/plugin marketplace add ~/cry-skill` and `/plugin install cry@cryskill`. In the VS Code panel, send `/plugin` alone and use its dialog.

## Token savers

Third-party tools the plugin wires in. Install them once per machine; each is optional and the plugin works without it.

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

## Learnings inbox

Each user grows their own copy of the skills:

1. In any project, when a rule is worth keeping, say "ghi lại" or "log learning". Claude calls `log_learning`, which appends to `LEARNINGS.md` at the root of the clone. The file is git-ignored, so it stays private and never conflicts with upstream pulls.
2. Now and then, open Claude Code in the clone and say "cập nhật skill" or "update skills from learnings". The `cry-evolve` skill walks through the entries one group at a time and writes only what is approved.
3. Update the marketplace (`claude plugin marketplace update cryskill`) so every session picks up the new rules.

If the clone is not found automatically, set `CRY_REPO` to its path in `plugins/cry/.mcp.json`.

## Extending

| Change | Where |
|---|---|
| New skill | `plugins/cry/skills/<name>/SKILL.md` |
| New MCP tool | a function decorated with `@mcp.tool()` in `plugins/cry/mcp/server.py` |
| Folders scanned by cry-tools | `CRY_SCAN_ROOTS` in `plugins/cry/.mcp.json`, several separated by `:` |

After any change: bump `version` in `plugins/cry/.claude-plugin/plugin.json` and update the marketplace.

## Credits

- Code-style and review rules adapted from Ponytail (github.com/DietrichGebert/ponytail, MIT).
- Used as installed tools, not copied: RTK (github.com/rtk-ai/rtk, Apache-2.0 OSS edition), codebase-memory-mcp (github.com/DeusData/codebase-memory-mcp, MIT), pyright-lsp (github.com/anthropics/claude-plugins-official), MarkItDown (github.com/microsoft/markitdown, MIT).

## License

MIT, see `LICENSE`.
