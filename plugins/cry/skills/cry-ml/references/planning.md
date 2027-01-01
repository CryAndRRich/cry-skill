# Planning a version

A version plan goes through the grilling rounds in `cry-research` before its audit.

## Scope and wording

- A version is complete only when every step of its approved plan has run. While steps are open, say "part A is done, steps X to Y are open", never "the most complete version", even if a file was already built. Finish the open steps before the next version starts; ideas for the next version are only noted.
- Plans and surveys give the order of the work and what decides the next step. No dates, roadmap or day-by-day calendar: the user manages the timing. Say once that a submission file is ready; never ask how many submissions are left and never push the user to submit.
- While the user is still improving the result, release clean-up, reproduction scripts and paper text stay out of the plans. Keep one parked list of what they will need, and start on it only when the user says improving stops. The code itself stays clean all the time.

## Choosing the direction

- Before proposing a main direction, go through all project docs, not only the newest results, and keep a ledger: finding, how it was tested, result, what use is left or why it is closed. A finding that failed in one role may serve in another (training target, filter, check). Also look for ideas never run and parts of the system never refreshed. Show the user what each finding becomes in the plan.
- When drafts or surveys for this version exist and the user asks for the plan, complete it from them: no fresh inventory and no second survey, also not after the user says the plan lacks something new. Look first for draft ideas closed for a weak reason or never run, check those with one short reading, and make the strongest one the core.
- The plan opens with what is new against the last version. Repairs and tuning are listed apart, because the user does not count them as an improvement.
- Exploration phase ("có đề xuất gì thì nói hết ra rồi thử"): list all ideas at once, uncertain ones too, then test them with small, cheap checks whose pass mark is written first. Note every result, failures included, for the next version. The user values ideas from other fields and helper models that do not vote themselves; for each, state the other field's problem, its solution, and what it corresponds to here.

## Audit before calling it ready

Audit the plan and its code without being asked:

- Follow the chain from experiment to recipe, training, evaluation, pass mark and submitted file: every link uses the same settings, folds, steps, weights and metric.
- Compare with the project's rules and earlier findings.
- Run each judging script on old models whose result is known.
- Check memory and time limits against the size of the new model.
