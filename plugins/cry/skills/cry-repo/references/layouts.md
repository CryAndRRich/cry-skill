# Repo layouts

Pick the closest layout and create a folder only when it has a file. Show the tree and wait for a yes before creating it. An existing repo keeps its layout unless the user asks to reorganise it.

`data/` has three stages: `raw/` (as received, never edited), `interim/`, `processed/` (what the models read). Scripts rebuild the last two from `raw/`.

## ML or research

```
<repo>/
├── <package>/      data/, models/, losses/, engine/ (train, evaluate), utils/
├── configs/        one file per experiment
├── scripts/        entry points: prepare data, train, evaluate
├── notebooks/
├── tests/
├── data/           raw/, interim/, processed/
├── weights/
└── results/        <run>/ with config, log, metrics
```

A competition repo is the same, plus `submissions/`.

## Data analysis with an app

```
<repo>/
├── <package>/      data/, eda/, modeling/
├── app/            entry file, views/ (one file per page), data/ (small tables the app reads)
├── notebooks/
├── tests/
├── data/           raw/, interim/, processed/
└── reports/        figures/, tables/
```

## Web

```
<repo>/
├── backend/        app/ (one folder per feature), tests/
├── frontend/       src/
├── deploy/         compose, nginx, monitoring
└── docs/
```
