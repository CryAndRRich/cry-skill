---
name: cry-evolve
description: Fold the LEARNINGS.md inbox of the cry-skill clone into the user's skills. Use only when the user asks to update, evolve or refresh their skills from the learnings ("cập nhật skill", "update skill từ learnings").
---

# cry-evolve

Turns candidate rules in `LEARNINGS.md` (root of the cry-skill clone, git-ignored, filled by the `log_learning` MCP tool) into skill rules. The user approves every change.

1. Read `LEARNINGS.md` and every SKILL.md and reference file under `plugins/`.
2. Group the entries by the skill section they belong to. Merge duplicates. For each entry mark: new, already covered (cite the line), or conflicts with a rule (quote both).
3. Present one group at a time, in Vietnamese chat: the proposed English rule text and where it goes. Wait for the verdict (ok, edit, drop) before the next group.
4. Write only approved rules into the skills, keeping each skill's style and length. A section that grows past about 15 bullets moves to `references/`.
5. Remove handled entries (approved or dropped) from `LEARNINGS.md`; keep the ones the user deferred.
6. Bump the patch version in `plugins/cry/.claude-plugin/plugin.json`, record the new rules in the top entry of `CHANGELOG.md` (rename it to the new version unless that version is already on GitHub), and tell the user to run `/plugin marketplace update cryskill`.

Never commit or push; the user decides.
