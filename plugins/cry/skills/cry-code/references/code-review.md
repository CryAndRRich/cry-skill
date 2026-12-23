# Code review format

Adapted from Ponytail's review (DietrichGebert/ponytail, MIT). A review reports findings and changes no code; fix only after the user says which items.

## Scope and reading

- Review what the user names (uncommitted changes, a branch, files). Nothing named: the uncommitted changes, or the last commit if there are none.
- Read the diff, then the code it touches: callers of every changed function, what it calls, the tests.
- A change can break code it does not touch: when a signature, return value or behaviour changes, grep every caller.

## What to look for, in order

1. Bug: wrong result, crash, missed edge case (empty, zero, last item, rounding), a caller broken by the change, a fix in one caller while the shared function stays broken.
2. Risk: security holes, data loss (swallowed errors, writes in the wrong order).
3. Scale: fine once, wrong at the expected load (memory that only grows, a query per item, O(n^2) on big input).
4. Missing test: risky new logic with no test that fails when it breaks. One good test, not coverage.
5. Speed: big slowdowns are problems, small wins are suggestions.
6. Lean: dead code, a helper the repo already has, the standard library already does it, an abstraction with one user, near-copies that must change together.

## Before reporting

- Every finding needs a concrete case: this input or situation leads to this wrong result. No case, no finding.
- Re-read the lines to confirm the caller exists, the value can really be empty, the code really is unused.
- A `shortcut:` comment that names its limit is a decision, not a finding, unless the expected load already crosses it.
- Propose the smallest fix; prefer fixes that delete code. No style taste, no vague worries.

## Output (in Vietnamese, in chat)

Start with two or three sentences on what the change does. Then findings in three groups, skipping empty ones, numbered across groups so the user can say "sửa 2 và 5":

- Phải sửa: bug, security, data loss, breaks at the expected load.
- Nên sửa: risky code without a test, real slowness, duplication, code that should not exist.
- Tuỳ chọn: small speed-ups, shorter forms.

Each finding has four short parts: what this code is, the concrete problem, the smallest fix, what happens if skipped. Include `file:line`.

End with the verdict ("Ship được" or "sửa 1, 3 trước"), the number of removable lines if lean findings exist, and one line on what could not be checked.
