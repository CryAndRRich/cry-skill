---
name: cry-server
description: The user's rules for GPU servers and long-running jobs. Use whenever a task involves a server or SSH, handing over a run command, launching or monitoring a job, checking or proposing a GPU, estimating run time, or cleaning up a server ("chạy trên server", "lệnh chạy", "GPU nào", "dọn server").
---

# cry-server

All cry-core rules still apply, above all section 3 (sync only after a yes, write only in `haitn`).

## Machines

Never pick a GPU yourself, not even automatically by free memory. Ask, or use exactly the GPU the user named for that run.

Exception: a standing word from the user for one project ("whichever GPU has room, just try it"). It covers only runs already approved, never the GPUs the user named as closed, and does not carry over to another project. Sample memory for one minute, start a dummy of the run's size, and start the real run only if the dummy survives at least 90 seconds. A GPU that killed a dummy or a run is not used again. Report where the runs landed.

Machines, SSH aliases, VRAM and user folders: references/machines.md. Environments, disk state and datasets change over time: check them on the machine when needed.


## Commands handed to the user

- Every job command runs in the background with `nohup`, a PID and a log file, then prints `echo "PID $! -> $LOG"` and the matching `tail -f` line. No duration threshold.
- Estimate the duration first, including disk reads. When launching a long job, give the start time and the expected end time.
- That estimate is "preliminary": the speed of an earlier run on a quieter GPU does not carry over. After about 10% of the first long job, recompute it from the measured seconds per step times the steps and jobs left, and tell the user at the next check when it moved by more than 1.5x. Give the time without early stopping, and say what could shorten it.
- A smoke run of a few dozen steps is not a forecast either: file cache and parallel runs on the same disk can make the real run several times slower. Give the end time only after a few hundred steps with all runs going; before that, label it a rough guess. Read command-line overrides back from the saved config before the start: a "false" parsed as a string counts as true.
- No monitor re-armed for hours and no message at every expiry. After a launch, check once that it really started, give the expected end time, and let the run write its result to a file. Look again when the user asks. Meanwhile, offer work that needs no GPU: survey, plan audit, CPU checks.
- Every training run saves a resumable state (weights, optimizer, step, random state) at intervals and on SIGTERM. "If it gets killed, do not run it again" means no automatic restart, not no checkpoints. Resume only when the user asks, or in the one out-of-memory restart of an unattended queue.
- Before a long job, before an unattended queue, and before changing code while runs wait: read references/long-jobs.md.
- Never chain `cd ... && git pull && ... && nohup ... &`. Preparation (export, `df -h`, `mkdir -p` of the log folder) goes on separate lines. Check the block with `bash -n` before handing it over.
- Do not create new `.sh` files to wrap job commands, unless the project already has that convention.
- Code never hard-codes a GPU index by default: take it from an argument or an environment variable. No loops that wait for a free GPU (the one exception, an unattended queue the user asked for, is in references/long-jobs.md). Reserve memory up front at the measured peak plus 2-4 GiB.
- Long jobs print progress with wall-clock time and ETA, startup included. A silent stretch is indistinguishable from a hang.
- Shared servers: `df -h` before writing anything large, never download a full large dataset.
- Every run saves everything needed to analyse it later, not only the final number: full config, code commit or hash, the exact command, machine, GPU, duration, iterations, batch size, seed, the full log, loss and metric curves over time, per-sample results when cheap. Keep it together in the run's folder or zip. Reported numbers come from the metrics or eval files, never from printed logs.

## Checking a shared GPU

The numbers go to the user, who picks the GPU.

- One `nvidia-smi` reading misleads: load and free memory swing within a minute when other jobs run in cycles. Sample every GPU every 5 s for at least one minute (`timeout 65 nvidia-smi --query-gpu=index,memory.free,utilization.gpu --format=csv -l 5`) and list the processes on the candidates.
- Judge by the lowest free memory seen, minus the measured peak of all own processes together (ten small jobs can fill a GPU that has room for each one), and keep at least 6 GB free for the others.
- The launch script checks free memory once more on the chosen GPU and refuses to start below that limit.
- An empty GPU may be guarded: runs there can be killed within a minute. With the user's word, start one run, watch it for at least 90 seconds, then report whether it lives. If it is killed, do not start there again, and say who or what stopped it if that is visible. Prepare the fallback GPU first. A yes for one run does not cover the next run.
- Peak memory differs between folds and batches, so a cap taken from one fold can kill another run after an hour. Measure the peak on the largest batches of every fold, or compute their sizes, before setting the cap. Log the largest batch and the reserved memory during the run.
- When launching and at every status check, say unasked how many more jobs fit into the free memory, or what prevents it. Heavy jobs go first. A plan with many runs says in one line why it needs that number and what fewer runs would no longer show.
- A prediction job that does not fit on a crowded GPU: first cut the work and the memory instead of waiting or moving to another card. Read only the items and folds that changed, and use a smaller inference batch. Run some items that already have stored results again with the smaller batch and report the largest difference, to show that both settings give the same output. Meanwhile start the steps that do not depend on this job.

## Status report ("check tiến độ")

1. Done, running and still open, counted in the steps of the approved plan.
2. The expected end time, and whether it moved.
3. What happens when it ends: which steps follow by themselves, which need somebody to start them and how long they take, and whether a file to submit exists then.

Name failures and slots that only wait. A status such as "waiting for the author" also says who has to do what, and what goes on meanwhile.

## Teardown at the end of a project

- List every path the setup created, not only the code folder: env, package caches (such as `conda_pkgs`), downloaded tools, temp folders, logs. For each give the size, what is lost and where another copy lives.
- After a yes, delete only those paths, inside `haitn` only, then parent folders left empty. Never touch files of other projects: a cache or env that another project also uses stays.
- Report free disk space before and after.
