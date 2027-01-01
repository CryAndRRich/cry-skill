---
name: cry-evolve
description: Fold the LEARNINGS.md inbox of the cry-skill clone into the user's skills, mine old conversations for rules never captured, or audit the skills. Use only when the user asks to update, evolve or refresh their skills from the learnings ("cập nhật skill", "update skill từ learnings"), to mine their history ("ruminate", "đào lịch sử"), or to audit the skills ("audit skill", "rà skill").
---

# cry-evolve

Turns candidate rules in `LEARNINGS.md` (root of the cry-skill clone, git-ignored, filled by the `log_learning` MCP tool) into skill rules. The user approves every change.

1. Read `LEARNINGS.md` and every SKILL.md and reference file under `plugins/`.
2. Group the entries by the skill section they belong to. Merge duplicates. For each entry mark: new, already covered (cite the line), or conflicts with a rule (quote both).
3. Present one group at a time, in Vietnamese chat: the proposed English rule text and where it goes. Wait for the verdict (ok, edit, drop) before the next group.
4. Write only approved rules into the skills, keeping each skill's style and length. A section that grows past about 15 bullets moves to `references/`.
5. Remove handled entries (approved or dropped) from `LEARNINGS.md`; keep the ones the user deferred.
6. Bump the patch version in `plugins/cry/.claude-plugin/plugin.json`, record the new rules in the top entry of `CHANGELOG.md` (rename it to the new version unless that version is already on GitHub), and tell the user to run `/plugin marketplace update cryskill`.

## Mining old conversations

When the user asks ("ruminate", "đào lịch sử"). Adapted from brainmaxxing (poteto/brainmaxxing, MIT).

- Check the size first, then extract only the user's messages from `~/.claude/projects/*/*.jsonl` with a script in the scratchpad.
- Split them into batches, one agent per batch under `cry-agent`, asking first.
- Keep a finding only if it recurs in 2 or more conversations or costs a lot when missed, and the skills do not say it yet.
- Show a table: finding, quoted evidence and how many times it occurs, proposed rule. Approved rules then go through the steps above.
- Never copy secrets or personal data out of the transcripts, and skip anything from `cry-personal`.

## Auditing the skills

When the user asks ("audit skill", "rà skill").

- Look for sections that are too long, duplicates, project-specific detail, stale facts, contradictions, and rules that a script or hook could enforce instead.
- A rule earns its place when Claude would get it wrong without it, when it comes up often, or when getting it wrong is costly.
- Report only, numbered, most serious first; fix after the user picks.

Never commit or push; the user decides.
