# Quiz HTML template

One self-contained `.html` file: inline HTML, CSS and vanilla JavaScript, no external dependencies, works offline. The bank's build script fills the template with the selected questions.

## Look

Minimal and typography-focused: clean sans-serif font, neutral background, generous whitespace, clear hierarchy. All UI text in the quiz language.

## Questions

- One question per screen, with Previous and Next.
- Options are clickable boxes; checkboxes for multi-select, single choice otherwise. True/false items have two fixed options.
- On submit: correct selections turn green, wrong selections turn red, missed correct options are shown in green, a short explanation appears below, and the question locks.

## Navigation grid

A numbered box per question: grey unanswered, green correct, red wrong. Clicking a box jumps to that question.

## Randomisation

On start and on Reset, shuffle question order and option order within each question, keeping the answer mapping and explanation intact. Options flagged as position-dependent are not shuffled.

## Summary

A Finish button opens a summary: score (e.g. `165 / 200`), exact percentage, and "Review incorrect answers", which filters the grid to the red boxes.
