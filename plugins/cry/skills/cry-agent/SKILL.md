---
name: cry-agent
description: The user's rules for splitting work across several subagents so the results fit together - surveys, research directions, verifying a list, parallel reviews, fresh-eyes (goldfish) review of a plan or document, and hand-off to another agent. Use before proposing or starting any subagent ("chia agent", "nhiều agent", "song song", "goldfish", "review bằng mắt mới", "bàn giao").
---

# cry-agent

All cry-core rules still apply: subagents are bound by the local machine limits, the download rules and the ban on commits.

## Before starting

- Ask first: what each agent does, how many agents, the expected time, and the clock time by which all must end.
- Split only independent parts. If they are independent, propose several agents: the user prefers more agents over a long wait. Use one agent per item when verifying a list, and one per direction in a survey.
- Parts must not overlap: split a survey by question or sub-topic, and give each agent its own search terms, venues or years, so no two agents read the same papers.

## The brief

An agent knows only what the brief says.

- Goal, scope and what is already ruled out; the files or links to start from; what it must not do (edit project files, heavy local work, full dataset downloads, Kaggle, bypassing blocks).
- Limits: an end time, a source cap (as in `cry-research`), and one output file of its own.
- One shared output template for every agent, so the results merge. Per finding: the claim; the evidence, with its source and the place in it; how deeply it was read; confidence (strong, weak, guess); open questions. Sources follow the naming and index of `cry-research`.
- When the topic has competing names, give a short glossary so all agents use the same terms.
- Write findings to the file as they come, not at the end: an agent can be cut off at any time.
- Front-load the brief: put in everything already known. A longer brief costs one read, rediscovery costs many turns.
- Cap each agent's scope (files, sources, items); split again rather than widen a brief.
- Send large payloads (long logs, screenshots, whole documents) to a subagent, so the main chat gets only the summary.
- Never let two agents edit the same file or the same Canva design.

## While they run

- Do independent work meanwhile; do not wait or poll. When the user asks for progress, read each agent's file and report a table: done, in progress, not started.
- When an agent fails or runs out of time, keep what its file holds and say what is missing. Restart it only after asking.

## Merging

- Merge into one draft yourself. Dedupe sources. Keep contradictions visible with both sources instead of averaging them. Mark claims that rest only on an abstract.
- Cross-review: a different fresh agent reads each part (see references/goldfish.md), then revise into one merged draft, all inside the total time limit.
- Before reporting, check the main claims yourself by opening the source at the cited place. Check an agent's artifacts (its file, the sources it cites, the diff), never only its summary: agents report what they meant to do, and a confident tone is not evidence.
- Tell the user what each agent covered, what nobody covered, and which claims were checked.

## Fresh-eyes review

For a fresh-eyes review of a plan, design, version plan, survey or report, and for a drift check of docs against code, read references/goldfish.md.

## Hand-off when the usage limit is near

- Put one self-contained START HERE section at the top of the hand-off file, with older states below a line: the current state and deadline; what is ready and what is not yet sent; how strong the evidence for each change is, missed marks included; paths on every machine; what runs and when it should end; what starts by itself and what does not; the next steps as commands, untested ones marked; the open question to the user; the rules that are easiest to break. Copy scripts out of the scratchpad into the project, point to the section from CLAUDE.md, and check that every named path exists.
