# Papers

## Writing a paper

- The venue's template, page limit and anonymity rules come first. Otherwise follow `cry-report`: section A, and the LaTeX conventions and checks of section C. Unlike a course report, a paper may cite an arXiv preprint when no published version exists.
- Agree on an outline first: one sentence per section saying what it must prove. Then write method and results, then introduction, and the abstract last.
- Introduction: why the problem matters now; what exactly is missing, backed by the survey; what this paper does about that same gap. A gap about speed answered by a method for accuracy is a mismatch. Each listed contribution points to the section or table that proves it.
- Abstract: problem, approach, main result with its number, what it means. Every number matches the tables.
- Title: offer 3 to 5 candidates. Key concept first, about 15 words at most, no "A study of", no claim stronger than the results.
- The verb matches the evidence: "is consistent with", "is associated with", "predicts", "improves", "causes" are different claims. When editing, never move a claim up or down this scale, and never drop a hedge, a scope or a negative result, without showing the old and new sentence to the user.
- One term per concept through the whole paper. Define each abbreviation once at first use, separately in the abstract and in the body.
- Follow ../cry-core/references/writing.md. Also cut "comprehensive", "cutting-edge" and "it is worth noting that". Keep "robust" only for measured robustness.
- A paragraph that would fit unchanged in any other paper on the topic gets tied to this one or cut.
- Limitations are real ones, each with its effect on the claims.

## Reviewing a paper

- Only when asked; report findings, change nothing. Read the PDF as a reviewer who has nothing else.
- Order: the contribution in one sentence (known before, known after); whether the evidence supports each claim; method, baselines and missing related work; writing last. Open with the single most serious problem.
- Each finding: place in the paper, the problem, what a reviewer would conclude, the smallest fix, and its cost (text only, new analysis of existing runs, new run). Group them as in a `cry-code` review: Phải sửa, Nên sửa, Tuỳ chọn.
- No findings or praise invented to fill a list. Never predict an acceptance score.
- A manuscript the user reviews for a venue is confidential: check that venue's policy on AI tools before opening it.

## Answering reviewers

- Split the reviews into numbered points (R1.1, R1.2, ...) and skip none. Show a table: point, type (misreading, text fix, new analysis, new run), proposed answer, cost. Write replies only after the user approves it. Points raised by several reviewers come first.
- A reply quotes the point, answers it in the first sentence, gives the evidence, and says where the paper changed.
- Disagree with a reason and evidence. If a reviewer misread something, also make that passage clearer.
- Never claim or promise an experiment without the user's approval. New numbers follow the tracing rules in SKILL.md ("Results that go into a paper").
- Before sending: respect the length limit and anonymity, and check that every change promised is really in the PDF.

## Before submitting

- Read the venue's current author page and note the date read. Check page limit, required sections and checklists, and anonymity (names, acknowledgements, repo links, PDF metadata, self-citations written as "our previous work").
- Tell the user exactly what the venue requires on disclosing AI use. Never leave it out silently.
- The user submits; Claude never does.
