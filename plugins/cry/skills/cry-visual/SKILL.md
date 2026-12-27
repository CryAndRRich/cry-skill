---
name: cry-visual
description: The user's visual rules for slides, Canva, spreadsheets, charts, posters, dashboards, Streamlit apps and public demos (websites and web apps: cry-web). Use before creating or editing any of them, and before the first Canva or Google Sheets tool call of a session ("làm slide", "sửa slide", "canva", "sheet", "vẽ biểu đồ", "dashboard").
---

# cry-visual

All cry-core rules still apply. For dashboards, Streamlit apps, small deployments and public demos, also read references/apps.md.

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
- Slide text and speaker notes follow ../cry-core/references/writing.md; bold labels on long bullets stay.
- Short but with enough context to understand. Explanation that does not fit goes into speaker notes.
- With no template to follow: kicker 24, title 60, body 24, chart labels at least about 14; text boxes anchored middle; line spacing 1.2.
- Default font: Lato for all text, chart labels included. An existing template or a font the user or project names comes first. In Canva, find it with `search_fonts("lato")` and pass its `font_ref`. In matplotlib, register the Lato .ttf files with `font_manager`.
- With no template to follow, no plain white background. Use one subtle gradient for the whole deck: a light colour in two opposite corners, almost white in the middle where the text is. Check that light panels and grey text still stand out on it, and lower the strength if they do not.
- One language for the whole deck, appendix included. Never show an original and its translation side by side: keep only the slide language and use fewer slides. Never title a translation "word for word". When the original is needed as evidence, keep it in a separate file and name that file once on the slides.
- Figures pasted from a report onto a gradient background: redraw them with the tool's own shapes. Arrows: 90 degree elbows with rounded corners.
- Course project decks: check every number against the report and the content against the grading guide and lectures; use the lecture terminology. Flag any value that had to be estimated.
- Tables: body text at least about 22 pt on a 1920x1080 slide. When a table does not fit, drop low-value rows or tighten line spacing, never shrink the font. Size columns to their content and centre the table, never stretch it to the full width.
- Merging or deleting slides: move the useful content of the removed slide into the kept slide or its caption, merge both slides' speaker notes and time ranges, renumber the page-number text on every later slide, and report the renumbering.

## Canva

Editing API:

- Font sizes: the API uses px, the editor shows pt (px = pt x 4/3). For an integer editor size, send pt x 4/3 (24 pt = 32 px). To match slides the user fixed by hand, read those slides first and copy their API values per role.
- `add_text` without `font_ref` falls back to Canva's default font: always pass the deck font's `font_ref`, read from an existing text element.
- Text spans cannot be underlined: mark emphasis with bold or colour and say so in the caption.
- `set_background` takes only a solid colour or an image. For a gradient, draw a 1920x1080 PNG locally, preview it under a few exported slides, upload it with `create-upload-url`, then set its `media_id` on every page in one call.
- Arrowheads: `update_line_properties` on an existing line, end marker `triangle` in lowercase.
- An `elbowed` line with rounded corners comes first. Only when it bends in the wrong place, draw two straight lines instead.
- Overlap warnings for text on a panel are expected: check the thumbnail, then commit with `commit_despite_warnings`.

Token use: every Canva tool result stays in the conversation and is re-sent on each later turn, so keep results small.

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
