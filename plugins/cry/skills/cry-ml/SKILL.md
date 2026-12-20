---
name: cry-ml
description: The user's rules for machine-learning experiments, Kaggle/CodaBench/OLPAI competitions and GPU training runs. Use together with cry-core whenever a task involves training or evaluating models, writing Kaggle notebooks, planning experiment versions, or reading run results.
---

# ML experiments and competitions

All cry-core rules still apply (nothing heavy on the local Mac, the user picks the GPU, every version starts as an approved plan).

## Versions

- V(N+1) is reserved for a real step in method and starts with a fresh survey (task, data, recent papers and foundation models, top results, lessons from V(N)). Bug fixes and small tuning are V(N).1, V(N).2.
- Every submitted or scored file is a V-number. Never invent other labels. Diagnostic runs are "evaluate run 1, 2", not versions.

## Reporting a run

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
- External data and foundation models are allowed by default unless the competition rules ban them; do not ask. Test labels are never allowed, in any form.
- One session = one project or competition. If a message, log or zip is about another one, reply only that it belongs to another session and do nothing else.
- Keep the original submission file and weights until the score is in. Variants get new names.
- Split train/test by independent units (patient, group, site, time). Never shuffle time series. Fit scalers and encoders on train only.
- An exact zero delta across many runs means the two arms were identical at the model: check the actual model input before interpreting it.
