# Canva

## Editing API

- Font sizes: the API uses px, the editor shows pt (px = pt x 4/3). For an integer editor size, send pt x 4/3 (24 pt = 32 px). To match slides the user fixed by hand, read those slides first and copy their API values per role.
- `add_text` without `font_ref` falls back to Canva's default font: always pass the deck font's `font_ref`, read from an existing text element.
- Text spans cannot be underlined: mark emphasis with bold or colour and say so in the caption.
- `set_background` takes only a solid colour or an image. For a gradient, draw a 1920x1080 PNG locally, preview it under a few exported slides, upload it with `create-upload-url`, then set its `media_id` on every page in one call.
- Arrowheads: `update_line_properties` on an existing line, end marker `triangle` in lowercase.
- An `elbowed` line with rounded corners comes first. Only when it bends in the wrong place, draw two straight lines instead.
- Overlap warnings for text on a panel are expected: check the thumbnail, then commit with `commit_despite_warnings`.

## Token use

Every Canva tool result stays in the conversation and is re-sent on each later turn, so keep results small.

- Overview of a design: `read-design` with `fields` `design_metadata` and `page_metadata` only. Then read `design_content` only for the pages being changed (`page_indices`). Never re-read the whole design.
- Thumbnails: only of the pages just edited, once after the whole batch of edits, not after each operation. No thumbnails of the whole design unless the user asks.
- One editing transaction per task: open it once (its `code_guide` is long), put every operation on a page into one `edit-design-v2` call, commit once at the end.
- Draft all text in chat first and let the user approve it, then apply it in one pass. No trial-and-error rounds in Canva.
- Large edits (many pages) go to a subagent, so Canva results stay in its context and the main chat gets a summary. Ask before starting it, as for any background subagent.
- After finishing a design, suggest `/compact` or a new session before moving to other work.
