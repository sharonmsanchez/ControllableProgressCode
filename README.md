# Controllable Progress

Experiment code and analysis pipeline for the paper "Controllable Progress as an
Intrinsic Value Signal in Cognitive Control" by Machado Sanchez, S.,
de Gardelle, V., Blain, B.


## Repository layout

```
ControllableProgressCode/
├── README.md              ← you are here
├── requirements.txt       ← Python dependencies for the analysis
├── task/                  ← the online experiment (jsPsych 6.3.1 + JATOS)
└── analysis/              ← the analysis pipeline (Python)
    ├── LP_dataWrangling.py    raw JATOS export → tidy per-measure CSVs
    ├── LP_AnalysisPaper.py    all models and figures reported in the paper
    ├── data/                  input data
    └── figures/               generated figures
```

## Quick start

### Run the analysis

```bash
pip install -r requirements.txt
cd analysis
python LP_AnalysisPaper.py
```

This reproduces every regression table (printed to stdout) and every figure
(written to `analysis/figures/`) reported in the paper. Requires `pandas >= 2.2`.

You do not normally need to re-run `LP_dataWrangling.py`: the CSVs it produces
are already in `analysis/data/`, and the raw export included here is a
single-participant anonymised example rather than the full dataset.

### Run the experiment

The task is a static jsPsych study served through [JATOS](https://www.jatos.org/)
(collected on JATOS 3.8.4). It cannot be run by opening `task/index.html`
directly: it calls `jatos.onLoad()`, and `jatos.js` is injected by the JATOS
server at runtime. To run it, copy `task/` into a JATOS study assets folder and
create a study with a single component pointing at `index.html`.

Before it will run you must replace the redacted placeholders in
`task/index.html` (`REDACTED_REDIRECT_SERVER_URL`, `REDACTED_STUDY_FOLDER`,
`REDACTED_API_KEY`) with real values, or remove the redirect branch in
`submitFunction()` and call `jatos.endStudy()` unconditionally.

## Data and privacy

The data in `analysis/data/` has been **de-identified for publication**:

- Prolific participant IDs have been replaced throughout by sequential
  pseudonymous codes (`P001`, `P002`, …), applied consistently across every file
  so that participants can still be linked across tables.
- `data/LP-raw.txt` is a single-participant anonymised example of the raw JATOS export


## Citation

> Citation details will be added once the manuscript is published.

## License

Copyright (c) 2026 S. Machado Sanchez, V. de Gardelle, B. Blain.

- **Code** (`task/`, `analysis/*.py`) — [MIT License](https://opensource.org/licenses/MIT).
- **Data and stimuli** (`analysis/data/`, `task/shapes/`, `task/img/`, `task/icons/`) —
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). If you use these, please
  cite the paper.

`task/jspsych-6.3.1/` is third-party code by Joshua R. de Leeuw, distributed under its
own MIT license (see [`task/jspsych-6.3.1/license.txt`](task/jspsych-6.3.1/license.txt)).
