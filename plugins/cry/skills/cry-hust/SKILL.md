---
name: cry-hust
description: Open the offline HUST timetable planner (cry-hust) in the browser, or answer questions about a HUST class timetable file. Use when the user asks to plan or build a HUST semester timetable, pick classes, or open the planner ("xếp thời khoá biểu", "mở xếp lịch", "mở cry-hust", "tkb").
---

# cry-hust

A static page in `app/` of this skill's folder. It reads the school's timetable file (.xlsx or .csv) in the browser, so it needs no server, network or install.

## Open it

Run the command for the user's OS with the absolute path of `app/index.html` in this skill's folder:

| OS | Command |
|---|---|
| macOS | `open "<skill dir>/app/index.html"` |
| Linux | `xdg-open "<skill dir>/app/index.html"` |
| Windows | `start "" "<skill dir>\app\index.html"` |

Then tell the user, in one short message:

1. Pick the timetable file in step 1. A browser cannot load a local file by path, so the user must pick it. If you know where the file is, give its path.
2. Add courses, mark the half-days to keep free, press "Xếp thời khoá biểu".
3. The last file, the chosen courses and saved plans are remembered by the browser for the next visit.

## Answering questions without the page

When the user asks something like "IT3080 có những lớp nào" or "lớp 178094 học phòng nào", read the file directly (pandas or openpyxl; for a .csv try UTF-8, then cp1252). Do not open the page for that.

Facts about the school's file:

- The header is the row holding `Mã_lớp`, `Mã_HP`, `Thứ`, `Thời_gian`, `Loại_lớp` (row 3 in recent exports). A class spans one row per session (`Buổi_số`).
- `Thời_gian` is `HHMM-HHMM`; `Tuần` lists teaching weeks (`22,25-31,33-40`); `Thứ` 2-7 is Monday to Saturday.
- A BT class points to its LT class in `Mã_lớp_kèm`; students register with the BT code only. Courses with `Cần_TN` = TN also need one TN class.
- A .csv saved by Excel as ANSI loses Vietnamese letters (they become `?`). Codes, days, times and weeks stay correct; suggest the .xlsx or a "CSV UTF-8" export for readable names.

## Changing the app

- Files: `app/index.html`, `app/style.css`, `app/core.js` (parsing, search, scoring; no DOM, runs in Node), `app/app.js` (UI), `app/vendor/xlsx.full.min.js` (SheetJS, Apache-2.0, `vendor/LICENSE.sheetjs`).
- UI text is Vietnamese; code and comments are English.
- Test `core.js` in Node against a real timetable file in the scratchpad, then check the page in headless Chrome (screenshot) before handing it over. Never ship a school timetable file in the repo.
