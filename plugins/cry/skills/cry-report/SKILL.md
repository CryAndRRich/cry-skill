---
name: cry-report
description: The user's rules for written reports - project reports under lead/ (Vietnamese Markdown), course proposals and final reports (English LaTeX) and homework write-ups. Use before writing, editing, translating or checking any report ("viết báo cáo", "sửa report", "proposal", "final report"). For research papers and literature surveys use cry-research as well.
---

# cry-report

All cry-core rules still apply. Citation checks follow the Citations section of `cry-research`.

Two kinds of report, with different rules. Section A applies to both.

## A. Every report

- The reader receives only this one file. No local paths, no internal codes, no account of the process ("downloaded", "could not find"), no mention of tools or agents.
- Read ../cry-core/references/writing.md before writing, and do its last read before handing over.
- Go straight to conclusions. Each point lives in one place, never repeated. Do not add opinions or recommendations nobody asked for: say them in chat instead.
- Keyboard characters only (Vietnamese letters with diacritics are fine): no em/en dashes, no "…", arrows, ≥, ×, Greek letters or emoji. Run a non-ASCII check before handing over.
- Avoid ";" almost entirely. Use bullets only when the points are truly parallel, otherwise write a paragraph.
- Explain each term or metric where it first appears. No vague words. Cite authors as "Fung et al. 2019".
- Before a large rewrite, propose a top-down outline (big parts, then sub-points) and wait for approval.
- When asked to fix wording, change words only: never add sentences or restore sentences the user deleted. Keep the user's own wording and layout choices.
- Figures: refine the version the user picked, never redesign. Orthogonal arrows with rounded corners, no overlapping text, figure text in English. Generate figures from a script (never hand-edit images) and open the PNG/PDF to check it. Delete rejected options right away.
- Report, slides, README and command help tell the same story about how the data was made, above all who labelled it (people or an LLM) and who did the second pass. Before publishing, compare that statement in all of them with the project records. If they disagree, tell the user and propose fixing the wrong one; making another document neutral does not fix it. Never write that people labelled the data without evidence.
- Finally, reread the whole file as an outsider who has never seen the project. Rewrite any sentence that needs inside knowledge.

## B. Project reports (folders under `lead/`): Markdown, Vietnamese

- One standalone Markdown file (for example `LITERATURE_REVIEW.md` at the project root). Figures live in `figures/`; the Markdown only references them.
- Written in Vietnamese, keeping technical terms in English. This is an exception to the all-English file rule.
- Numbers: "." for decimals, "," for thousands (7.4%, 71,487).
- Open with the problem (exactly what the user inputs and what the system returns), then the questions derived from it, then the sections. No summary section, no "open questions" section. Headings are noun phrases, one consistent form.
- A literature review presents products and studies only, synthesised by finding: each section opens with its conclusion, each bullet is one finding with its number and source. Never a paper-by-paper list. Products: what they do only, no history, deals or prices.
- Citations: name the source inside the sentence (author + year + venue, or document number and date). No [n] numbering, no reference list. Drop any number whose source cannot be named concretely.
- Separate evidence from inference (for example numbers borrowed from another setting). Do not overstate maturity. No snapshot numbers that age (GitHub stars, last-update dates).
- Bullets with "-" only, no numbered lists. Add a glossary table at the top when there are many terms.
- Check Markdown on every edit: no stray `\` escapes, tables flush left, balanced `**` pairs, no space just inside a bold pair, no 3+ blank lines in a row.

## C. Course reports (proposal, final report): English, LaTeX

- English, LaTeX, compiled mainly on Overleaf. Follow the course's instruction file for the outline, and use the terms and frameworks from the lectures.
- References: peer-reviewed conference or journal papers only, no arXiv-only preprints. Look each one up online before adding it and drop unconfirmed fields. Use `\cite{}` with a bibliography at the end (BibTeX or `\bibitem`). Respect the course's limit on the number of references.
- Careful academic register. Section and subsection titles are noun phrases. A proposal is written in the future tense and never mentions difficulties met along the way.
- LaTeX conventions: `itemize` only, never `enumerate` (ordered steps get bold labels such as "Step 1 - ..."). No ";". Limit ":" to labels, refs, URLs and quoted paper titles. Table text left-aligned, cells are phrases without a final period.
- Default layout unless the project or its template says otherwise: `article`, 11pt, a4paper, 2.5 cm margins, Latin Modern (T1 `fontenc` + `lmodern`, no Times/newtx), default line spacing and default serif bold headings. `\small` only for tables and captions.
- Figures use the body font. For Latin Modern in matplotlib (fonts ship with it): `font.family` "cmr10", `mathtext.fontset` "cm", `axes.unicode_minus` False, `axes.formatter.use_mathtext` True, `fontfamily="cmb10"` for bold. In plain text cmr10 draws `<`, `>`, `_` and `|` as wrong glyphs: write them in math mode or as words. Draw at the real text width (about 6.3 in) and include at `\linewidth`. Leave clear padding between text and box edges.
- After every edit, check with a script: balanced `{}`, matching `\begin`/`\end`, zero `enumerate`, every `\cite{}` has an entry, no non-ASCII characters. Compile with `tectonic` in the scratchpad and make sure the log has no `Overfull \hbox`.
- Once the user has fixed the page layout, an edit must keep every page boundary: compare the first and last words of each page with the previous build, and trim on the same page wherever text was added.
- Homework: write the README first and wait for approval before exporting to PDF (pandoc + tectonic) or zipping. Answer exactly what the exercise asks.
- Submissions with their own template (for example ACL): ask which `.tex` file is canonical before editing, and add no spacing tweaks the template does not allow.
