# Visual style: slides, spreadsheets, charts, UI

Colours, word limits and slide counts differ per project: take them from the project, the existing file or the user, never from a default.

## All visual work

- Contrast: body text must read easily on its background. No dark text on a light tint of the same hue.
- Status colours: colour only the status cell, a light background with bold text, one distinct hue per state. Never dim the whole row, never grey for "done".
- One font. Integer font sizes. One size per role (title, body, caption) across the whole file.
- No special characters in visible text (>=, x, en dash, +, &, Greek letters, curly quotes, unicode fractions): write them as words ("and", "to", "1/2"). The user may allow specific ones per tool (e.g. a Canva arrow, "~" in Sheets).
- No clipped or overlapping text: rows and boxes tall enough for wrapped lines. Check by exporting to PDF or an image and looking at it.
- Separator lines must be clearly visible. Remove decoration that carries no meaning.
- Colour to show grouping: one colour per group, the same colour for that group in every table.
- Case: capitalise only the first letter and proper names; a main title may be all caps. Bold only titles, group names, key columns and totals. No italics.
- Editing an existing file: keep its template, fonts and sizes, and keep every manual change the user made.

## Slides

- Bullets over paragraphs; a long bullet starts with a bold label ("Generator: ...").
- Short but with enough context to understand. Explanation that does not fit goes into speaker notes.
- With no template to follow: kicker 24, title 60, body 24, chart labels at least about 14; text boxes anchored middle; line spacing 1.2.
- Figures pasted from a report onto a gradient background: redraw them with the tool's own shapes. Arrows: 90 degree elbows with rounded corners.
- Course project decks: check every number against the report and the content against the grading guide and lectures; use the lecture terminology. Flag any value that had to be estimated.

## Canva (token use)

Every Canva tool result stays in the conversation and is re-sent on each later turn, so keep results small.

- Overview of a design: `read-design` with `fields` `design_metadata` and `page_metadata` only. Then read `design_content` only for the pages being changed (`page_indices`). Never re-read the whole design.
- Thumbnails: only of the pages just edited, once after the whole batch of edits, not after each operation. No thumbnails of the whole design unless the user asks.
- One editing transaction per task: open it once (its `code_guide` is long), put every operation on a page into one `edit-design-v2` call, commit once at the end.
- Draft all text in chat first and let the user approve it, then apply it in one pass. No trial-and-error rounds in Canva.
- Large edits (many pages) go to a subagent, so Canva results stay in its context and the main chat gets a summary. Ask before starting it, as for any background subagent.
- After finishing a design, suggest `/compact` or a new session before moving to other work.

## Spreadsheets

- Hide default gridlines. Outer border medium, inner lines thin and light, header row with a heavier line above and below. After reordering rows, clear all borders in the table and redraw them, so no stale lines remain.
- Thin separator rows between groups; merge the group-name cell; order groups by when they are used; merge identical items into one row.
- Main table centred. Summary table: labels left, numbers right.
- The unit column holds a short unit only (bottle, pack, box); size, pack count and brand go in Notes.
- Formulas: one form per column (`=D*E`), no constants hidden in formulas (a discount is its own cell or column), parameters such as rates and budget in their own cell. Summary totals stay correct when rows are added (range found by group name, not a fixed range).
- No extra columns or summary tables the user did not ask for.
- Reference sheets are read-only. When the user asks for an answer in chat, do not edit the sheet yet.
- Personal data: copy only the fields asked for (e.g. phone), never ID numbers, birth dates or emails.
