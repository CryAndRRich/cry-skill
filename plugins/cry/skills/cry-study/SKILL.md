---
name: cry-study
description: The user's rules for writing tutoring material (one LaTeX lesson per session, Vietnamese, secondary-school maths). Use whenever a tutoring lesson, exercise sheet or worked solution is created, edited or compiled, for example in the GS folder.
---

# cry-study: tutoring lessons

Defaults. The folder's CLAUDE.md (preamble, header, exact LaTeX macros) or a direct instruction from the user overrides them. Lesson documents (`.tex`, `.pdf`) are written in Vietnamese; this is an exception to the all-English file rule.

## Folders and files

- One lesson = one folder named `YYYY_MM_<teaching days joined by ->__<Topic>`, days always two digits (`2026_11_23-24-26__Bất_đẳng_thức`). When a lesson teaches one method, name the topic after the method.
- The folder holds `<folder name>.tex` and `<folder name>.pdf`. The date in the page header matches the folder name.
- A new zip from the user: extract it, rename the `.tex` after the folder, restyle it, compile, then delete the zip once the user agrees.

## Writing a lesson

- Before writing, open an existing lesson of the same kind as the model. Keep its preamble, header, footer and layout.
- Order: Theory (idea, solving steps, examples), then Exercises, then Solutions. Number exercises continuously, never "Part A/B"; each statement carries all its own hypotheses. The number of exercises is whatever the user asks. No "(BTVN)" labels.
- Write for the student's level: explain step by step, use the names taught in Vietnamese schools ("bất đẳng thức Cauchy", not AM-GM) and the method's proper name (e.g. "phép thế Ravi").
- No Greek letters (students confuse alpha with a). No `\Leftrightarrow`: use words ("hay", "tức là") or one step per line; `\Rightarrow` is fine.
- Nothing extra: no geometric meaning, no "another way is ...", no "(Kiểm tra: ...)" lines. Centre only the title. Solving steps are always indented so they never look like the flush-left "Dạng ..." headings.
- Pick exercises of exactly the type being taught (e.g. pure Vieta problems), not olympiad tricks or general proofs, unless the user asks.

## Checking

- Verify every solution numerically with `python3 -I`: substitute roots into the original equation, test inequalities on random values. For irrational equations, handle the case where the conjugate denominator is zero before multiplying by the conjugate.
- After every edit: balanced `{}`, matching `\begin`/`\end`, even `$`, paired `\left`/`\right` on each `aligned` line.
- Compile with `tectonic` in the scratchpad; the log has no `Overfull \hbox`. Break long formulas with `aligned`.
- No page holding only a few lines: count lines per page with `pdftotext -f p -l p` and tighten (inline short statements, merge sentences) until the page breaks are clean.
