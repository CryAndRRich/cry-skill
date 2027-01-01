# Fresh-eyes (goldfish) review

Adapted from the Elephant-Goldfish Model (google/elephant-goldfish-model, Apache-2.0). The main session is the elephant: it holds the context and writes the document. Goldfish reviewers see only the document, so they catch assumptions and vague passages the author no longer notices.

## When

- When the user asks ("goldfish", "review with fresh eyes", "rà bằng mắt mới").
- Offer it, without running it, before the user approves a large plan, design, version plan or report rewrite.

## Isolation

- Each reviewer is a fresh subagent that gets only the document path and the files the document links to. Never pass it the chat, the intent or a summary: it would inherit the same blind spots.
- Reviewers are read-only and write their findings to their own file in the scratchpad.

## Four lenses, one agent each, run in parallel

1. Zoom out: is this needed now, is there a simpler way, does existing code or a tool already do it, is anything over-built.
2. Comprehension: gets the document alone. First paraphrase what it proposes in its own words; a section it cannot paraphrase is a must-fix. Then list undefined terms and assumed knowledge.
3. Critic: claims without evidence, failure modes and risks not addressed, conflicts with the project's rules and earlier findings.
4. Readiness: could someone carry it out without making design decisions? Flag vague steps and missing files, commands, tests or pass marks.

## After

- Compare the comprehension paraphrase with what was agreed: a mismatch means the text is unclear, not the reader.
- Check each finding against the document before showing it, and drop those that do not hold.
- Report in chat grouped Phải sửa, Nên sửa, Tuỳ chọn (as in a `cry-code` review): place, problem, smallest fix.
- The user picks what to fix. A second round uses new agents and runs only when asked.
- A goldfish review does not replace tests or code review.

## Drift check

On request ("drift", "tài liệu còn khớp code không"), compare design docs, README and CLAUDE.md with the current code. List each difference and let the user decide whether the doc or the code changes.
