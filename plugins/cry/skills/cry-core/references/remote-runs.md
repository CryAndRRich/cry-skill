# Servers and run commands

## Machines

The user's folder on every server is named `haitn`. Write only there. Which GPU a run uses is always the user's call: never pick one yourself, not even automatically by free memory. Ask, or use exactly the GPU the user named for that run.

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
- Never chain `cd ... && git pull && ... && nohup ... &`. Preparation (export, `df -h`, `mkdir -p` of the log folder) goes on separate lines. Check the block with `bash -n` before handing it over.
- Do not create new `.sh` files to wrap job commands, unless the project already has that convention.
- Code never hard-codes a GPU index by default: take it from an argument or an environment variable. No loops that wait for a free GPU. Reserve memory up front at the measured peak plus 2-4 GiB.
- Long jobs print progress with wall-clock time and ETA, startup included. A silent stretch is indistinguishable from a hang.
- Shared servers: write only in `haitn`, read-only elsewhere, `df -h` before writing anything large, never download a full large dataset.
- Every run saves everything needed to analyse it later, not only the final number: full config, code commit or hash, the exact command, machine, GPU, duration, iterations, batch size, seed, the full log, loss and metric curves over time, per-sample results when cheap. Keep it together in the run's folder or zip. Reported numbers come from the metrics or eval files, never from printed logs.
