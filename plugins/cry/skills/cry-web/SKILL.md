---
name: cry-web
description: The user's rules for designing and building websites and web apps - planning, visual design, UX, front-end code and checks. Use before creating, redesigning, editing or reviewing any web page, landing page, web app or front-end component ("làm web", "website", "landing page", "frontend", "ui ux", "giao diện web").
---

# cry-web

All cry-core and cry-code rules still apply. Slides, spreadsheets, charts and Streamlit apps follow `cry-visual`. Quiz pages follow `cry-subject` and the timetable planner follows `cry-hust`: the rules below do not apply to them unless the user asks.

## Process

- Before any code, settle in one message: what the page is for, who uses it, the one main action, the real content available, and any site the user likes. Fill in what the project already answers and ask only for the rest.
- Name the kind of page, because it sets the style: persuade (landing page), operate (app, dashboard, tool), read (docs, article), show (portfolio). Operate and read pages stay calm and familiar; bold ideas belong to the other two.
- Propose a short design plan in chat and wait for a yes: 4 to 6 named colours with hex values, fonts and their roles, a layout sketch in ASCII, and the one element people should remember.
- Colours, fonts, spacing and radius live in one tokens file (CSS variables). Never type a raw value in a component.
- Stack: plain HTML, CSS and JavaScript for a small page or an internal tool; Next.js with TypeScript for a product with several pages, login or a team. An existing project keeps its stack.
- Editing an existing page keeps its look, texts and behaviour outside the request. A redesign is a separate request.
- Use real content. Mark placeholder text and numbers clearly; never invent customers, reviews or statistics.

## Checks before hand-over

- Look at the rendered page before saying it is done: code that reads well is not proof. Take screenshots with the installed Chrome in headless mode, saved in the scratchpad, never by opening a window on the user's screen.
- Default set: 1440 px in light and in dark. Add 1280 and 1920 px once the layout is settled, and 360 px only in the phone step.
  - Theme: headless Chrome copies the system setting, so always pass it: `--blink-settings=preferredColorScheme=1` for light, `=0` for dark. Also `--headless=new --window-size=1440,900 --screenshot=<png>` and a `--user-data-dir` in the scratchpad.
  - Phone: a window under 500 px is laid out at 500 px and then cut. Screenshot a small wrapper page that shows the site in an iframe 360 px wide, with `--window-size=500,800` (a local file also needs `--allow-file-access-from-files`).
- Fix everything seen in one round, then take the set again. After two rounds, show the user what is left instead of polishing on.
- Go through this list:
  - Look: matches the approved plan, nothing overflows or overlaps, long Vietnamese text fits, no placeholder text left.
  - Not a template: hide the logo and the name; if the page could belong to any other product, change the first screen and the copy. Then go through "Avoid unless the user asks" in references/design.md: one match needs a reason, several mean a redesign of that part.
  - Both themes: text contrast at least 4.5:1 (3:1 for large text), measured, not judged by eye. No raw colour outside the tokens file.
  - Use: the main action works from start to end; loading, empty and error states were each seen; Tab reaches everything and the focus ring shows.
  - Technical: no error in the console, no broken link or image, no secret in the browser code.
  - Public pages also get the speed and SEO checks in references/engineering.md.
- Locally: a static page, a dev server for one project, and headless Chrome, one at a time; stop them when done. Before the first `next build` or Lighthouse run of a project, state the expected time and memory and ask.
- Hand over with: the screenshots as links, what was checked, what was not (for example "phone not done yet"), and how to open the page.
- A review request gives findings only, most serious first: where, what the user of the page suffers, how to fix it. No scores. Edit only after "sửa".

## References

- Before choosing or changing anything visible (colour, type, layout, images), read references/design.md.
- Before building or changing a form, a data view, navigation or motion, read references/ux.md.
- Before writing the code, loading data, tuning speed, or putting a page online, read references/engineering.md.
