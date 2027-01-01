# UX

## Clear at once

- The first screen answers: what is this, what can I do here, what do I press. One main button per view.
- Navigation and controls look and sit where people expect them. New ideas go into the look, never into how a menu, a filter or a table works.
- Buttons say what happens ("Lưu thay đổi", not "Gửi"), and the same action keeps its name in the button, the dialog and the message after it.

## Words on the page

- Copy follows ../cry-core/references/writing.md. Say what the product does, for whom, in words the visitor uses. A title that would fit a competitor's site gets rewritten ("Xếp thời khoá biểu trong 5 phút", not "Nâng tầm trải nghiệm học tập").
- Write for people who scan: the point in the title, the detail below it, short paragraphs, the words that matter at the start of a line.
- Keep the maker's side out of the interface: no prompt instructions, tech stack, database field names or design reasons ("processed 100% in the browser") unless the visitor needs them to decide.
- No hint that repeats its button or label. If the label is unclear, fix the label.

## Every state

- Every view that loads data has five states: loading, empty, error, partial or very long content, and normal. Empty says what to do next; an error says what went wrong and how to fix it, without apologies.
- Loading: nothing under about 0.3 s, then a skeleton or a spinner that keeps the layout still. Over 10 s, show progress and allow cancelling.
- Destructive actions offer undo; when undo is impossible, ask first and name what will be lost.
- Filters, tabs, search and page number live in the URL, so reload, back and sharing a link work.
- An element meant to be on every page (mascot, player, floating button): before coding, list every page and every dialog, drawer and overlay state, and test it in each. A native modal `<dialog>` is drawn above the whole page, so move the element into the open dialog and back when it closes. Also test with reduced motion, and at phone size once the phone step has started.

## Forms

- Every field has a visible label; a placeholder is only an example. Correct `type`, `inputmode` and `autocomplete`. Never block paste.
- Check a field when the user leaves it, not on every key. Show the error next to the field, keep everything typed, and move focus to the first error on submit.
- The submit button stays enabled until the request starts, then shows progress and blocks a second click. Warn before leaving with unsaved changes.
- Ask only for what is needed, and never for the same thing twice. Accept Vietnamese names, phone numbers with spaces or +84, and dates as dd/mm/yyyy.

## Keyboard and accessibility

- Native elements first: `button` for actions, `a` for links, `dialog` for dialogs. No click handler on a `div`.
- Everything works with the keyboard, the focus ring is always visible and not hidden under a sticky header, Escape closes what opened, and focus returns to where it was.
- Icon buttons have an `aria-label`, images an `alt`, messages that appear later an `aria-live` region. Set `lang="vi"` or the page's language. Colour is never the only sign of a state.

## Screen sizes

- Desktop first: design and finish the page for 1280 to 1440 px wide, and check that it still works at 1920 px. The phone version is a later step, started when the user asks.
- Until then, keep the way open: flex and grid instead of fixed widths and absolute positions, a viewport meta tag, zoom never disabled, nothing reachable only by hover or only by dragging.
- The phone step: 360 px wide, no sideways scrolling, wide tables scroll inside their own box or become rows of cards, touch targets 44 px, input text 16 px or more (otherwise iOS zooms in).

## Motion

- Motion must have a job: confirm an action, show where something came from, or soften a sudden change. None on actions done many times a day or by keyboard.
- 150 to 250 ms for most things, up to 400 ms for dialogs and drawers. `ease-out` when entering, exit slightly faster. Animate `transform` and `opacity` only, name the properties, never `transition: all`.
- No fade-in on every section while scrolling. At most one planned entrance per page. Respect `prefers-reduced-motion` with a gentler version.
