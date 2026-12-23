---
name: cry-server
description: The user's rules for GPU servers and long-running jobs. Use whenever a task involves a server or SSH, handing over a run command, launching or monitoring a job, checking or proposing a GPU, estimating run time, or cleaning up a server ("chạy trên server", "lệnh chạy", "GPU nào", "dọn server").
---

# cry-server

All cry-core rules still apply, above all section 3 (sync only after a yes, write only in `haitn`, the user picks the GPU).

## Machines

Never pick a GPU yourself, not even automatically by free memory. Ask, or use exactly the GPU the user named for that run.

| Machine | SSH alias | GPUs | VRAM per GPU | User folder |
|---|---|---|---|---|
| Local Mac | - | none (Intel i3, 8 GB RAM) | - | - |
| 3gpu server | `aiotlab_3gpus` | 3x NVIDIA A30 | 24 GB | `/mnt/disk1/aiotlab/haitn/` |
| vaipe server | `vaipe_aiotlab` | 1x NVIDIA GeForce RTX 4090 | 24 GB | `/mnt/disk4/haitn` |
| brev-h100 | `brev-h100` | 8x NVIDIA H100 | 80 GB | `/data/haitn` (data, runs), `/home/ai4life/haitn` (code) |
| aiotlab-ws | `dc_2_user01` | 1x NVIDIA RTX PRO 5000 Blackwell | 48 GB | `/mnt/disk1/aiotlab/haitn/` |
| Kaggle | - | 2x T4 | 14.6 GB | - (12 h session limit) |

Environments, disk state and datasets change over time and are not recorded here. Check them on the machine when needed.

## Commands handed to the user

- Every job command runs in the background with `nohup`, a PID and a log file, then prints `echo "PID $! -> $LOG"` and the matching `tail -f` line. No duration threshold.
- Estimate the duration first, including disk reads. When launching a long job, give the start time and the expected end time.
- That estimate is "preliminary": the speed of an earlier run on a quieter GPU does not carry over. After about 10% of the first long job, recompute it from the measured seconds per step times the steps and jobs left, and tell the user at once when it moves by more than 1.5x. Give the time without early stopping, and say what could shorten it.
- Never chain `cd ... && git pull && ... && nohup ... &`. Preparation (export, `df -h`, `mkdir -p` of the log folder) goes on separate lines. Check the block with `bash -n` before handing it over.
- Do not create new `.sh` files to wrap job commands, unless the project already has that convention.
- Code never hard-codes a GPU index by default: take it from an argument or an environment variable. No loops that wait for a free GPU. Reserve memory up front at the measured peak plus 2-4 GiB.
- Long jobs print progress with wall-clock time and ETA, startup included. A silent stretch is indistinguishable from a hang.
- Shared servers: `df -h` before writing anything large, never download a full large dataset.
- Every run saves everything needed to analyse it later, not only the final number: full config, code commit or hash, the exact command, machine, GPU, duration, iterations, batch size, seed, the full log, loss and metric curves over time, per-sample results when cheap. Keep it together in the run's folder or zip. Reported numbers come from the metrics or eval files, never from printed logs.

## Checking a shared GPU

The numbers go to the user, who picks the GPU.

- One `nvidia-smi` reading misleads: load and free memory swing within a minute when other jobs run in cycles. Sample every GPU every 5 s for at least one minute (`timeout 65 nvidia-smi --query-gpu=index,memory.free,utilization.gpu --format=csv -l 5`) and list the processes on the candidates.
- Judge by the lowest free memory seen, minus the measured peak of all own processes together (ten small jobs can fill a GPU that has room for each one), and keep at least 6 GB free for the others.
- The launch script checks free memory once more on the chosen GPU and refuses to start below that limit. It never switches to another GPU and never waits in a loop.

## Teardown at the end of a project

- List every path the setup created, not only the code folder: env, package caches (such as `conda_pkgs`), downloaded tools, temp folders, logs. For each give the size, what is lost and where another copy lives.
- After a yes, delete only those paths, inside `haitn` only, then parent folders left empty. Never touch files of other projects: a cache or env that another project also uses stays.
- Report free disk space before and after.
