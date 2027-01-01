---
name: cry-code
description: The user's rules for writing, changing, cleaning up, testing and reviewing code. Use before writing or editing any code in a project, when refactoring or removing dead code, when checking that a change keeps the results identical, and when the user asks for a code review ("review code", "rà code", "dọn code", "refactor").
---

# cry-code

All cry-core rules still apply. When the user asks for a review, follow references/code-review.md: a review reports and changes no code.

## Style

Adapted from Ponytail (DietrichGebert/ponytail, MIT): the best code is the code never written, but the change itself must be complete.

- Pick the first option that fully works: is it needed at all; does the repo already have a helper; the standard library; an installed dependency; one readable line; otherwise the minimum code that works. Never add a dependency for a few lines.
- Lean code: no dead code, imports, variables, parameters or dict keys nobody reads. No API "for later", no abstraction with one user. Delete rather than keep "just in case"; git keeps history.
- Cleanup after every edit: remove what the change left unused (imports, variables, functions, parameters, branches, files). Grep the callers before removing.
  - Check with tools already installed: `ruff check --select F401,F841,F811 <files>` (works on `.ipynb` too) and `vulture <package> --min-confidence 80`.
  - Dead code the change created: delete it now. Dead code that was already there, outside the task: list it in the report and delete only if the user agrees.
  - Always delete unreachable code (after `return`/`raise`), commented-out code blocks and leftover debug prints.
  - Names used dynamically (`getattr`, registries, strings in configs, `__all__`, CLI entry points) are false positives: grep the name as a string before deleting.
- Lazy about the solution, never about the change: update every caller, test and fixture the change breaks. After a rename, removal or signature change, grep the callers and every old string literal, including `tests/` even if git-ignored. For a bug, grep every caller and fix the root cause once in the shared code.
- Never cut: input validation at trust boundaries, error handling that prevents data loss, security.
- Comments: only the "why" the code cannot show, one line. A deliberate shortcut gets `shortcut: <the limit>, <when to upgrade>` (the `debt_ledger` MCP tool collects them).
- Meaningful names. No 1-3 letter names (`ej`, `f`, `r`). Exceptions: `np`, `pd`, `_`, `tp/fp/fn/f1`, code copied verbatim from upstream. One term per concept across a file.
- Files of about 250 lines at most. Split into subfolders by concern, never a flat folder of 20+ files.
- Code file names never contain `kaggle`, `version`, `v2`, `new`, `old`, `final`, `fixed` or dates.
- One experiment = one config in the standard package. No folder, script or class named after an experiment. No `legacy/` folder.
- ASCII only in code, log and print strings, and in repo Markdown: no em dashes, arrows, check marks, curly quotes. Two exceptions in Markdown: the box characters of a layout tree, and Vietnamese letters where Vietnamese is allowed. Check with `perl -Mutf8 -CSD -ne 'print "$ARGV:$.: $_" if /[^\x00-\x7F├└│─]/; close ARGV if eof' <files>` (macOS grep has no `-P`).
- Use current, non-deprecated APIs (`torch.amp`, not `torch.cuda.amp`). Do not assume old library versions.
- Reference repos are read-only: never import from them. Copying code into the project is fine when its licence allows it. Old code: read the logic and rewrite it optimised. A published method used as a baseline is ported, not copied in: see the `cry-ml` skill. Our own code is rewritten with correct logic, fixing the original's bugs.
- A script that changes state must give the same end state when run twice or rerun after a crash halfway. Check both cases before handing it over.
- When key order matters, `sort_keys=False`. Check a written file by loading it with the real loader, not an assert before the write.

## Tests and proof

- Local tests stay fast. Heavy tests (full flow, DDP) are marked slow and run only when that code changes. No tests for the obvious. Test by function, not once per config.
- Clean up after tests: `--basetemp` in the scratchpad, `__pycache__/`, `.pytest_cache/`, temp outputs. Say it was cleaned.
- "Nothing changed" (old code against new code on the same input) counts only when: both outputs are non-empty with the expected number of lines; every random generator is seeded (numpy and torch separately); and the old code run against itself is identical. Run that control before looking for a bug in the change: some libraries differ slightly between runs without any seed. Round such values in both versions, and in the pipeline too when results must be reproducible.
- Refactoring model code: keep the `state_dict` names, so old weights still load, and the order of random initialisation draws, so a seed gives the same initial weights. Prove it on CPU with small synthetic data: compare hashes of the initial weights, the outputs, and the weights after the last update. The best checkpoint alone is not enough, it may come from an earlier step.
