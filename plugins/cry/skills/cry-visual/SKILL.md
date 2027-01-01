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
- Editing an existing file: keep its template, fonts and sizes.
- Style of a character or illustration: when the user is unsure or dislikes the current one, render several clearly different, numbered styles side by side in one image, let them pick, then adjust the picked one. This settles faster than reworking one version from descriptions.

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

Before the first Canva tool call of a session, read references/canva.md (editing API quirks and how to keep token use low).

## Spreadsheets

- Hide default gridlines. Outer border medium, inner lines thin and light, header row with a heavier line above and below. After reordering rows, clear all borders in the table and redraw them, so no stale lines remain.
- Thin separator rows between groups; merge the group-name cell; merge identical items into one row.
- Main table centred. Summary table: labels left, numbers right.
- Formulas: one form per column (`=D*E`), no constants hidden in formulas (a discount is its own cell or column), parameters such as rates and budget in their own cell. Summary totals stay correct when rows are added (range found by group name, not a fixed range).
- No extra columns or summary tables the user did not ask for.
- Reference sheets are read-only. When the user asks for an answer in chat, do not edit the sheet yet.
- Personal data: copy only the fields asked for (e.g. phone), never ID numbers, birth dates or emails.
