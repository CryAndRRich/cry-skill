# Machines

| Machine | SSH alias | GPUs | VRAM per GPU | User folder |
|---|---|---|---|---|
| Local Mac | - | none (Intel i3, 8 GB RAM) | - | - |
| 3gpu server | `aiotlab_3gpus` | 3x NVIDIA A30 | 24 GB | `/mnt/disk1/aiotlab/haitn/` |
| vaipe server | `vaipe_aiotlab` | 1x NVIDIA GeForce RTX 4090 | 24 GB | `/mnt/disk4/haitn` |
| brev-h100 | `brev-h100` | 8x NVIDIA H100 | 80 GB | `/data/haitn` |
| aiotlab-ws | `dc_2_user01` | 1x NVIDIA RTX PRO 5000 Blackwell | 48 GB | `/mnt/disk1/aiotlab/haitn/` |
| Kaggle | - | 2x T4 | 14.6 GB | - (12 h session limit) |

brev-h100: code, data, runs, caches and environments all go under `/data/haitn`; the old code folder under `/home` is only a link. Which disk is full changes within days, so check both before a run. If the default disk is too full, give the user the numbers and ask for another place, which then holds for those runs only.
