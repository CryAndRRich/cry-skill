---
name: cry-subject
description: The user's workflow for university course material, review question banks, interactive HTML quizzes and exam cheatsheets. Use whenever the user asks to build or extend a question bank, generate a quiz, process new course documents (slides, past exams, exercises) or make a cheatsheet.
---

# cry-subject: course material, question banks, quizzes

Defaults. A course folder's CLAUDE.md, README or a direct instruction from the user overrides them.

## Before starting: ask for the blanks

Ask once, in one message, for whatever the folder's README, `sources.json` or the request does not already answer:

- Subject name, and the current lecturer whose slides define the syllabus.
- Exam scope: which chapters (midterm or final).
- Quiz language, chosen by the user for this quiz.
- Question types: single answer, multi-select, true/false.
- Number of questions (default up to 200), and whether to use only questions never used before.

## Course folder

- Sources: `lectures/<lecturer>/`, `textbooks/`, `exams/{midterm,final,solutions,photos}/`, `exercises/`, `labs/`. Source files are read-only and keep their original names. Textbooks are for fact-checking, never mined for questions.
- Work: `quiz/question-bank/`, `quiz/quizzes/`, `cheatsheet/`. A root README draws the tree with a line per folder.

## Phase 1: read each source once

- Read `quiz/question-bank/sources.json` first. Process only files that are new, whose sha256 changed, or whose status is `not_processed`.
- Extract text as cry-core section 5 says; OCR scans and photos with the `read_scan` tool; convert `.ppt/.doc` first. Save every extraction under `question-bank/extracted/` so nothing is extracted twice.
- Record each processed file in `sources.json`: status, method, recency tier, number of questions taken, extracted-text path.

## Phase 2: build the bank

- Files: `questions.json` (ready pool), `candidates.json` (duplicates, out-of-scope items with the reason, items with a todo), `quizzes.json` (question ids used by each quiz).
- Each question: stable id per chapter, `chapter`, `type`, unique `concept` slug, `tier`, `stem`, `options`, `answer`, `explanation`, optional `figure_svg`, optional `section` (study page only), `sources` (file and question number), `key_status`.
- Recency tiers: A = current lecturer's slides and exams of about the last 3 years; B = older dated exams; C = undated or old. A question takes the tier of its newest source; per concept keep the newest version.
- Syllabus filter: keep only concepts in the current slides and the exam chapters; others go to `candidates.json` skipped, with the reason.
- Deduplicate against the whole bank, exact and conceptual, by `concept`. Keep the clearest, most recent version.
- Answer keys: never trust a single source. Verify every answer as a domain expert; recompute numeric items by script. Key reliability, highest first: official LMS or Moodle review, real exam, several agreeing sources, one source, solved by us. Record it in `key_status`. A disputed key keeps the official answer with a note.
- Preserve extracted stems, options and meaning; translate faithfully when the quiz language differs. Write new questions only when a chapter is thin, and only from tier A concepts.
- Anti-guessing: no source citations in stems; options of similar length and form; explanations never name an option letter; position-dependent options ("all of the above") pinned last and not shuffled; multi-select stems say so ("Select all that apply" / "Chọn tất cả đáp án đúng") with varied counts and positions; correct positions balanced across A-D (about 25% each); a question that needs a figure gets an inline SVG redraw or is dropped.
- Fill-in or essay items become MCQs with plausible distractors, or are dropped.

## Phase 3: build the quiz

- Generate with the bank's script and HTML template; never hand-write a new quiz file. If the course has none yet, build both once, following references/quiz-html.md.
- Selection: unused questions first, then newest tier, spread across the scope's chapters. Options: chapters, count, one question per concept, seed.
- Offer the two-tab study page (references/quiz-html.md) when the user wants to read and practise at the same time, for example labs that each have their own theory.
- Output goes to `quiz/quizzes/` and is recorded in `quizzes.json`.

## Phase 4: report

Work without narrating the extraction. Then report briefly: files processed; questions added, rejected and deduplicated; wrong answer keys found in the sources; tier and chapter mix of the quiz; the HTML path.

## Cheatsheet

- Content lives in a text file and a script builds the PDF; never hand-edit the PDF.
- Follow the current lecturer's slides and cover the quiz sets.
- Full words and short sentences, readable later; drop minor facts rather than over-abbreviate.
- Fit the user's ruled grid and page limit exactly; check overflow after every build.
