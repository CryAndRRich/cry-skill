# Visual design

A direct wish from the user, the project's existing look or its brand overrides any of these.

## Direction

- Take the look from the subject itself: its materials, colours, images and words. If the same design would fit any other product, change it.
- Start from something real: the user's content, a site they like, or the working habits of that field. Avoiding the list below is not a style: without a real starting point, the page falls into the next common template.
- One memorable element per page; everything around it stays quiet. Before handing over, remove one decoration.
- Style of a character or illustration: when the user is unsure or dislikes the current one, render several clearly different, numbered styles side by side in one image, let them pick, then adjust the picked one. This settles faster than reworking one version from descriptions.

## Avoid unless the user asks

- The looks that give away a generated page: purple or neon gradients, gradient text, a cream background with a serif title and a clay accent, near-black with one acid accent, glass blur, glow.
- A page built from rows of identical icon, title and text cards; cards inside cards; a small label above every heading; 01, 02, 03 on things that are not steps; a coloured bar down one side of a rounded box; emoji as icons.
- The stock first screen: a pill badge, a huge centred title, one line below it and two buttons. Let the first screen show the product, the data or the task itself.
- Sections that all have the same height, spacing and weight, or a bento grid without enough content to fill it. Give more room to what matters more.
- A row of big numbers ("10,000+ users, 99.9% uptime"). Show a number only when it is real, has a source and helps the reader decide.
- Status dots and badges ("LIVE", "VERIFIED") on things that never change. A badge marks an exception: an error, a lost connection, work in progress.
- Sparkle icons, and arrows on every button.
- Component libraries left at their default look: give them the project's own colours, radius and spacing first.

## Type

- Default font: Be Vietnam Pro, self-hosted, weights 400, 500, 600 and 700, with a system fallback. Inter, Geist, Space Grotesk, Instrument Serif and Fraunces are the usual generated choices: use one only for a stated reason. Any other font must first be checked with Vietnamese accents ("Ậ ằ ỗ ự").
- One font family. A second one only for large titles on persuade and show pages.
- Body text 16 px or more, line height about 1.6, lines of 65 to 75 characters. Whole-number sizes, one size per role. Vietnamese titles need a line height of at least 1.2, so that stacked accents are not cut.
- Capitalise only the first letter and proper names. No all caps labels, no italics for emphasis. In visible text: straight quotes, "và" or "and" in place of "&", three dots in place of the single ellipsis character.

## Colour

- A neutral base, one main colour for the main action, plus status colours (success, warning, error) that are used for nothing else.
- Contrast at least 4.5:1 for body text and placeholders, 3:1 for large text and control borders: compute it, do not judge by eye, in both themes. On a coloured surface, secondary text is a shade of that colour, not grey.
- Every site has a light and a dark theme from the start. Components use only role tokens (background, surface, text, muted, border, main), and each theme gives them its own values; dark is not light inverted.
  - The first visit follows the system setting. A visible switch changes it and the choice is remembered. Set the theme before the first paint, so the page does not flash.
  - In dark: a dark grey base, raised surfaces slightly lighter instead of stronger shadows, less saturated colours. Set `color-scheme`, and check images, charts, logos and form controls in both.
- A plain light background is fine on the web. The gradient rule in `cry-visual` is for slides only.

## Layout

- Spacing in steps of 4 px. Small gaps inside a group, large gaps between groups, more space above a heading than below it.
- Group with space and alignment first, then a thin line, and a box only when the content is a separate object.
- Corner radius follows size: small controls small, large panels larger. Shadows only on things that float (menu, dialog), soft and offset downward.
- Operate pages are dense but ordered: the task is visible without scrolling, numbers are right-aligned with `tabular-nums`.

## Images and icons

- One icon set, one stroke weight (for example Lucide). Real or licensed images only, with the source noted. No stock-style decoration that says nothing about the product.
