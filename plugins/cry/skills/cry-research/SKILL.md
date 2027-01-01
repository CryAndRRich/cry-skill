---
name: cry-research
description: The user's rules for research work - literature surveys, reading papers, checking citations, and writing or revising a research paper. Use whenever the user asks to survey a topic, find or read papers, verify references, look for a research gap, or write, review, submit or answer reviewers of a paper for a conference or journal ("khảo sát", "đọc paper", "tìm paper", "viết paper", "kiểm tra trích dẫn").
---

# cry-research

All cry-core rules still apply. Experiments and training runs also follow `cry-ml`. Project reports under `lead/` and course reports follow `cry-report`.

Several checks here were inspired by academic-research-skills (Imbad0202, CC BY-NC 4.0); the text is our own.

## Grilling every plan, survey and proposal

Adapted from grill-me (mattpocock/skills, MIT). Every plan, survey and proposal goes through grilling rounds with the user before it counts as final.

- When: before a survey, to settle the question, period, sources and depth; after drafting a plan, survey or proposal, to check it and close what is open; then revise and present the final version.
- Treat the work as a tree of decisions: each decision opens the ones that depend on it. A round asks every question whose prerequisites are already settled, all at once. A question that depends on another question still open in the same round waits for a later round.
- Each question: a number, a short title, the options, and a recommended answer, worded so that "ok" accepts it. Questions are in Vietnamese. Wait for the answers before the next round.
- Facts are your job, decisions are the user's. Before a round, look up everything the project can answer (files, code, configs, docs, earlier results, the papers already read), and never ask the user for it. Use subagents only under the `cry-agent` rules, and do not ask a round while lookups are still running.
- Also grill the draft itself: every assumption without evidence, every step without a pass mark or an expected result, and every part that repeats an idea already tested (grep the docs) becomes a question.
- No cap on the number of questions, but every question must change the plan. The user can stop at any time and keep the current state.
- Done when no branch is open, every fact has been looked up, and nothing is silently assumed (not parked in a "to verify" list). Then revise the draft, list what changed against the draft, and wait for approval before any work starts.
- For a large plan, offer a goldfish review (`cry-agent`) after grilling, not instead of it.

## Reading and surveys

- Every source behind a decision is downloaded and read in full. Abstracts and search snippets only screen.
- Focus on the last two years before the survey date (write the date down). Prefer method papers; skip papers that only introduce or benchmark a foundation model. Prefer conference papers; arXiv is fine when the idea is strong.
- Download PDFs and clone repos (shallow, read-only), at most 15 PDFs and 15 repos per round. Read PDFs as cry-core section 5 says. Record how deeply each source was read (full text, sections, abstract). Retry a failed download at most twice.
- Record a reference repo (URL, commit, license) and the paper for every candidate method.
- For every method ask: does it really do what it claims, where are labels used, is the protocol comparable.
- Name reference files `<year>_<ShortName>_<venue>.pdf` and list each one in an index file.
- Reading note per paper: claim, method, data, main numbers, code link, and how much was read. A weakness names the design choice and when it would distort the result, marked "stated by the authors" (with the section) or "our inference". Only the abstract read: list no weaknesses.
- Before writing a survey, build a papers x themes table (supports, contradicts, not covered). Write by theme, and show contradictions instead of averaging them away.
- A survey large enough to split across agents follows `cry-agent`.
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

## Papers

Before writing, reviewing, revising or submitting a paper, or answering reviewers, read references/paper.md.
