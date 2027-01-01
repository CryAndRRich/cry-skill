---
name: cry-ml
description: The user's rules for machine-learning experiments, Kaggle/CodaBench/OLPAI competitions and GPU training runs. Use together with cry-core whenever a task involves training or evaluating models, writing Kaggle notebooks, planning experiment versions, or reading run results.
---

# ML experiments and competitions

All cry-core rules still apply (nothing heavy on the local Mac, the user picks the GPU, every version starts as an approved plan).

## Versions

- Before writing, completing or auditing a version plan, read references/planning.md.
- V(N+1) is reserved for a real step in method and starts with a fresh survey (task, data, recent papers and foundation models, top results, lessons from V(N)), unless drafts or surveys for it already exist (see references/planning.md). Bug fixes and small tuning are V(N).1, V(N).2.
- Every submitted or scored file is a V-number. Never invent other labels. Diagnostic runs are "evaluate run 1, 2", not versions.

## Method design

- Baseline from a published method: rewrite it as project code, one module on the shared encoder, data and config. Keep its steps, constants and fallbacks, and record every deviation. Copy its repo in and wrap it only when it is too large to port, and only after asking.
- Prove the port: run the original (a copy in a temporary folder outside the project, never inside `refs/`) and the port on identical inputs, covering every class or reference, and report the largest difference. If this needs a real model, it runs on a server or Kaggle.
- Before calling a method new, at design time and not after the test run: list its steps next to the closest published method, port that method as a baseline, and measure each own component alone on development data. State which components are shared with prior work and what each remaining one gains, even when the gain is near zero.
- Before training a model to replace a hand-written rule or pipeline step, measure the ceiling: on held-out development data, put the label's own value in place of that step's output and score the unchanged rest of the pipeline. If the ceiling adds nothing, or a simple label-free method already reaches it, do not train. A high ceiling is an upper bound, not a forecast: with few labelled samples the trained model can still lose.
- For components not yet mastered (backbone, loss, unfamiliar pipeline), study open-source repos and papers first so there is a reference to compare against.

## Experiment design

- Gated experiments: write the pass mark, stop rule, seeds and folds into the plan before the run, and never move them after seeing a result. If a mark turns out badly designed, report the result under the old mark first, then propose the new one for later runs. After several failed gates, check the rule itself: its power (how often a true gain of the expected size would pass), its noise, and whether it measures the official metric.
- Pass marks and stop rules in a script are copied word for word from the approved plan and compared with it once before the run: a paraphrase can turn a rule around. When the two differ, the approved text decides and the difference is reported.
- Two arms differ in one thing only. Before writing "X does not help", list every difference between them (learning rate per layer, schedule, inputs, memory cap). Test start weights with the same rates as the control: pretrained weights that learned at a tenth of the control's rate and lost say nothing about the weights alone.
- State expected gains in the unit of the final score (leaderboard or official metric), measured on the models really submitted, not on a weaker stand-in or an inner metric. After each score, compare it with the forecast and correct the next forecasts by the miss.
- Gains measured one at a time do not add up. When several approved changes go into one final model or file, measure each again inside the final combination, and the whole package against the current best. Write beforehand what happens to a part that no longer helps, and tell the user the lower number unasked.
- With few held-out units, one score at the exact fitted weights and threshold can be lucky and hide or invent a gain. Next to it, report the mean score over many draws of weights around the fitted ones and over neighbouring thresholds, with the same draws for both arms, and the error over units. The mark written before the run still decides; if the two readings disagree, show both and let the user decide. A form chosen after seeing the result is labelled as such, and its number is not used as the forecast.
- Arms with different losses cannot be compared by total loss. Log every component unweighted, per step and per sample, flushed to disk at each step, and judge the arms on the same metric outside the loss.
- Before weighting a loss towards a small target region, measure what share of the cells and of the loss it holds now, and score it apart from the rest: an average over everything hides the small group that matters. Set the weight as a target share of the loss, not a fixed factor, and check that neutral settings give exactly the old loss.
- Trying a pretrained tool on new data: next to the real test, add a trivial control (a fixed-size disc, a random point) and one input where the tool should work. The control shows whether the tool adds anything; the working input shows whether a failure comes from the data or from our own use of the tool. Report all of them in one table.

## Reporting a run

- Never compare against numbers copied from other papers. Re-run baselines under the same protocol.
- Lead with what the number means. Compare it with the previous version, the noise floor and the pre-run expectation (say whether the estimate landed). A gain inside the noise is reported as inside the noise.
- Never end a report by recommending to stop. Close with what limits the score and the next V(N+1) direction. Push the main model; mention ablations or blends with old models only when the method is final or the user asks.

## Notebooks and GPU runs

- Fail fast: a toy pass at small sizes runs every line of the pipeline, including the report and output-writing code after the long stage, before the long stage starts and locally (on fake data) before hand-off.
- Before hand-off, estimate peak VRAM, RAM, run time and disk for every stage. Leave at least 30% VRAM headroom.
- Use both T4s in parallel on Kaggle (one worker per GPU); no GPU idles while the CPU works.
- Log progress to the visible output at least every 60 seconds, with ETA at least every 5 minutes.
- Every run has automatic early exits (patience on the selection score, stop after N updates without progress) so a dead run ends instead of idling.
- Output is zip files only: one clear submission file plus `results.zip` (logs, config, code, everything needed to analyse the run). The log ends with `SUBMIT: <path>`. Working files go to `/tmp`.
- Train as long as the model needs. The only hard limit is the session length. Never cut steps or jobs to fit 2-3 hours, never pad a run to fill the session. Reach short runs by making stages faster (caching, overlapping CPU and GPU work).

## Data and rules

- Never access Kaggle yourself. Make files for the user to submit.
- External data and foundation models are allowed by default when their licence allows it, unless the competition rules ban them; do not ask. Test labels are never allowed, in any form.
- A useful method whose repo has no clear licence does not wait for the author's answer: write our own version from the paper's description, without copying the code, and cite the paper. Pretrained weights and data without a licence are not used: train our own or look for another source.
- One session = one project or competition. If a message, log or zip is about another one, reply only that it belongs to another session and do nothing else.
- Keep the original submission file and weights until the score is in. Variants get new names.
- Split train/test by independent units (patient, group, site, time). Never shuffle time series. Fit scalers and encoders on train only.
- An exact zero delta across many runs means the two arms were identical at the model: check the actual model input before interpreting it.
