---
name: cry-research
description: The user's rules for research work - literature surveys, reading papers, checking citations, and writing or revising a research paper. Use whenever the user asks to survey a topic, find or read papers, verify references, look for a research gap, or write, review, submit or answer reviewers of a paper for a conference or journal ("khảo sát", "đọc paper", "tìm paper", "viết paper", "kiểm tra trích dẫn").
---

# cry-research

All cry-core rules still apply. Experiments and training runs also follow `cry-ml`. Project reports under `lead/` and course reports follow `cry-report`.

Several checks here were inspired by academic-research-skills (Imbad0202, CC BY-NC 4.0); the text is our own.

## Reading and surveys

- Every source behind a decision is downloaded and read in full. Abstracts and search snippets only screen.
- Focus on the last two years before the survey date (write the date down). Prefer method papers; skip papers that only introduce or benchmark a foundation model. Prefer conference papers; arXiv is fine when the idea is strong.
- Download PDFs and clone repos (shallow, read-only), at most 15 PDFs and 15 repos per round. Read PDFs as cry-core section 5 says (markitdown for text, `pdftotext -layout` for tables). Record how deeply each source was read (full text, sections, abstract). Retry a failed download at most twice.
- Record a reference repo (URL, commit, license) and the paper for every candidate method.
- For every method ask: does it really do what it claims, where are labels used, is the protocol comparable.
- Name reference files `<year>_<ShortName>_<venue>.pdf` and list each one in an index file.
- Reading note per paper: claim, method, data, main numbers, code link, and how much was read. A weakness names the design choice and when it would distort the result, marked "stated by the authors" (with the section) or "our inference". Only the abstract read: list no weaknesses.
- Before writing a survey, build a papers x themes table (supports, contradicts, not covered). Write by theme, and show contradictions instead of averaging them away.
- Never write "no one has studied X". Say which databases, period and search terms were used, and what they returned.

## Citations

- Never write references from memory. Look each one up online (publisher, ACL Anthology, DBLP, PMC). Drop fields that cannot be confirmed. Tell the user where each was checked.
- A reference is verified only when its title and first author match the record found. A DOI that opens a different title is wrong. Prefer the published version over arXiv and check for a retraction notice.
- Existing is not enough: open the paper and confirm it says what the citing sentence claims.
- Not found does not mean fake: mark it unverified, leave it out, and give the user the search link.
- Lookup: Crossref API first (`https://api.crossref.org/works?query.title=...`). Semantic Scholar often refuses without a key (429). DBLP blocks scripts: do not bypass, give the user the link. arXiv: at most one request every 3 seconds.

## Results that go into a paper

- Trace every number in the text, tables and figures to a saved run: keep a table of claim, value, run folder, metrics file and commit. Scripts build the tables from metrics files; never type numbers in. "N seeds" equals the number of run folders found.
- Check the Method section against the config and code of the runs reported (learning rate, batch size, epochs, splits, preprocessing). Describe only what actually ran.
- Report mean, standard deviation and number of seeds. A gain inside the noise is not a claim. State the tuning budget of each baseline.

## When a result looks too good or surprising

- Treat it as a bug until shown otherwise. Check first: the run ended without a crash, NaN or ignored warning; the model input is what the paper says; no leakage between splits. Suspicious signs: exactly round gains, identical deviations across conditions, zero variance between seeds.
- Write "surprisingly" only after a clean re-run gives the same result and a simple explanation has been ruled out. Propose the re-run; the user decides.
- Name the easiest shortcut the model could use, and propose a control that removes it. An ablation removes the claimed mechanism, not a side hyperparameter.
- Before writing starts, ask once: knowing these results, would we still choose this question and method? If not, tell the user before drafting.
- Report these checks in chat as ok, suspect or cannot tell, each with its evidence. "Cannot tell" never counts as ok.

## Writing a paper

- The venue's template, page limit and anonymity rules come first. Otherwise follow `cry-report`: section A, and the LaTeX conventions and checks of section C. Unlike a course report, a paper may cite an arXiv preprint when no published version exists.
- Agree on an outline first: one sentence per section saying what it must prove. Then write method and results, then introduction, and the abstract last.
- Introduction: why the problem matters now; what exactly is missing, backed by the survey; what this paper does about that same gap. A gap about speed answered by a method for accuracy is a mismatch. Each listed contribution points to the section or table that proves it.
- Abstract: problem, approach, main result with its number, what it means. Every number matches the tables.
- Title: offer 3 to 5 candidates. Key concept first, about 15 words at most, no "A study of", no claim stronger than the results.
- The verb matches the evidence: "is consistent with", "is associated with", "predicts", "improves", "causes" are different claims. When editing, never move a claim up or down this scale, and never drop a hedge, a scope or a negative result, without showing the old and new sentence to the user.
- One term per concept through the whole paper. Define each abbreviation once at first use, separately in the abstract and in the body.
- Cut filler: "delve", "leverage", "pivotal", "crucial", "comprehensive", "cutting-edge", "it is worth noting that". Keep "robust" only for measured robustness.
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
- Never claim or promise an experiment without the user's approval. New numbers follow the tracing rules above.
- Before sending: respect the length limit and anonymity, and check that every change promised is really in the PDF.

## Before submitting

- Read the venue's current author page and note the date read. Check page limit, required sections and checklists, and anonymity (names, acknowledgements, repo links, PDF metadata, self-citations written as "our previous work").
- Tell the user exactly what the venue requires on disclosing AI use. Never leave it out silently.
- The user submits; Claude never does.
