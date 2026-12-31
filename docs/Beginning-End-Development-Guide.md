# Model Loop Lab: Beginning-to-End Development Guide

This guide records everything needed to rebuild Model Loop Lab from nothing, and every addition, removal or change made along the way. Claude updates it at the end of every work item. It is the project's main record under the IntelliDec Project Documents Standard (version 9; the adopted version is recorded in `Site-Milestones.md`).

## Overview

**What it is:** a portfolio project asking whether AI can build better AI: an evolution loop that improves forest-cover models, a fair race against Optuna and random guessing, and a model-collapse loop that shows where such loops break. Four notebooks, a static site and a presentation. Why it exists and for whom: [`Project-Brief.md`](Project-Brief.md).

**Where it lives:**
- Project folder: `B:\Development\Python\model-loop-lab` (PyCharm), branch `master`
- Code: https://github.com/schirko/Model-Loop-Lab (renamed from `model-loop-lab` on 2026-12-10; the folder keeps the lower-case name)
- Live site: https://schirko.com/scott/model-loop-lab/, published through the Schirko (portfolio) repo, folder `Schirko\scott\model-loop-lab`

**The other documents** (all in `docs/`):

| Document | What it holds |
|---|---|
| [`Project-Brief.md`](Project-Brief.md) | Purpose, audience, goals, alternatives, scope, constraints |
| [`Site-Milestones.md`](Site-Milestones.md) | Milestones and the Current Status block (IntelliDec Desk reads it) |
| [`Enhancements-and-Bugs.md`](Enhancements-and-Bugs.md) | The one task list (IntelliDec Desk reads it) |
| [`Learning-Guide.md`](Learning-Guide.md) | What was built and why, in plain language; rules for working on the project |
| [`Training-Guide.md`](Training-Guide.md) | Daily running and upkeep |
| [`Fallback-Guide.md`](Fallback-Guide.md) | Rebuilding the code and local setup |
| [`Disaster-Recovery.md`](Disaster-Recovery.md) | Rebuilding everything, including the site, the card and the emergency plan |
| [`Security.md`](Security.md) | Threat model, protections, secrets, privacy, checklist before each push |
| [`Site-Plan.md`](Site-Plan.md), [`Users-Manual.md`](Users-Manual.md), [`Pre-Launch-Checklist.md`](Pre-Launch-Checklist.md) | The published site: pages and look, how visitors use it, checks before each big release |
| [`FINDINGS.md`](FINDINGS.md), [`PRESENTATION_PLAN.md`](PRESENTATION_PLAN.md) | Every finding (published on the site); the slide-by-slide deck plan |

**How this guide is organized:**
- **Part 1** is the tech stack: the accounts, tools and outside services the project depends on.
- **Part 2** points to `Fallback-Guide.md` and `Disaster-Recovery.md`, the rebuild and recovery runbooks.
- **Part 3** explains how the pieces fit together.
- **Decisions** lists every significant choice, with the options considered and when to revisit it.
- **Part 4** is the development log (the standard's Steps and Change log), newest entry first.

---

## Part 1. Tech stack and outside services

### Accounts

| Account | Used for | Notes |
|---|---|---|
| GitHub (`schirko`) | The `Model-Loop-Lab` repository (named `model-loop-lab` until 2026-12-10) | Public repo |
| GitHub, Schirko repo | Publishing the site | The site is copied into `Schirko\scott\model-loop-lab` and deploys with schirko.com |
| VPS with Coolify | Hosting schirko.com | Coolify redeploys after the Schirko repo is pushed |

No database, Render or Neon account is needed. The site is static files only.

### Language and frameworks

| What | Version | Used for |
|---|---|---|
| Python | 3.14.7 | Everything except the presentation build |
| scikit-learn | 1.9.1 | Models, the Covertype download, scoring |
| pandas, NumPy, SciPy | 3.1.1, 2.5.5, 1.18.1 | Data handling |
| Optuna | 5.1.0 | The race's third searcher (notebook 03) |
| matplotlib | 3.11.2 | The notebooks' charts |
| nbconvert, markdown | pinned in `requirements.txt` | Running notebooks from the terminal; publishing notebooks and findings as web pages |
| pytest | 9.2.0 | Tests |
| python-pptx | 1.0.2 | Presentation formats (`requirements-presentation.txt`) |
| pptxgenjs, jszip, playwright | 4.0.1, 3.10.1, 1.63.0 | The deck and the card screenshot (`presentation/package.json`) |
| Plotly.js (basic bundle) | 2.35.3 | Interactive charts on the two experiment pages |

Every package is pinned; `requirements-lock.txt` holds all 74 packages of the working `.venv`.

**Hosting:** static files, published by copying the build into the Schirko (portfolio) repo; Coolify on the VPS redeploys schirko.com when that repo is pushed. The VPS, Coolify and the deployment belong to the portfolio project (`Disaster-Recovery.md`, Section 7).

**Local AI models:** none. The project trains its own scikit-learn models; no Ollama model or outside AI service is used.

**Outside services' limits and keys:** none of the services below needs an account, a key or a paid plan, and none has a limit this project comes near.

### Local tools

| Tool | Version used | Purpose |
|---|---|---|
| Windows PC | | Development machine |
| PyCharm | | Editor, terminal and Jupyter notebooks |
| Python | 3.14.7 (project `.venv`; packages pinned in `requirements.txt` and `requirements-lock.txt`) | Analysis, tests and the build script |
| Git | | Version control |
| Node.js | 22 LTS (packages pinned in `presentation/package.json`) | Presentation deck and portfolio screenshot |
| LibreOffice, Poppler | 24.2, 24.02 | Presentation PDF and slide images |

### Outside services the pages load

| Service | What | Why |
|---|---|---|
| Plotly (served from `site/assets/` since 2026-12-24; from cdnjs before) | `plotly-basic-2.35.3.min.js` | Draws the charts (line and bar charts only, so the smaller "basic" bundle) |
| Google Fonts | Newsreader (headings), Public Sans (text) | Page typefaces; the pages fall back to system fonts if blocked |

### Data

| Dataset | Where it comes from | Licence |
|---|---|---|
| Forest Covertype | scikit-learn `fetch_covtype()`, originally UCI Machine Learning Repository (Blackard and Dean, U.S. Forest Service and Colorado State University) | CC BY 4.0 |

---

## Part 2. Rebuild from scratch

The local rebuild (new PC to a running project) is in **[`Fallback-Guide.md`](Fallback-Guide.md)**. The full rebuild, from a new PC to a republished site, is in **[`Disaster-Recovery.md`](Disaster-Recovery.md)**, which links to the Fallback Guide for the PC part. It holds: what exists and where, every file in the project, tools and pinned versions, step-by-step recovery for each kind of loss, what the VPS must serve, and the numbers that prove a rebuild worked. It is kept current with every work item, and `tests/test_recovery_docs.py` fails if it falls behind (a new file not listed, or a package not pinned).

It replaced the earlier step list here on 2026-11-28 (E-036), which had fallen out of date (it listed only notebooks 01 and 02 and used `copy` instead of PowerShell's `Copy-Item`).

---

## Part 3. How the pieces fit together

**Ownership in the portfolio folder (standing rule).** This project owns only:
- `Schirko\scott\model-loop-lab\` (everything the build writes)
- `Schirko\scott\images\screenshots\model-loop-lab.png` (its card screenshot)

It never writes `scott\index.html` or `scott\styles.css`; the portfolio project owns those. Card changes are sent to the owner as text, and the owner passes them to the portfolio project. `scripts/build_site.py` writes only inside `SITE_DIR`, refuses any `SITE_DIR` not named `model-loop-lab`, and `tests/test_build_site.py::test_build_never_touches_portfolio_files` checks that the portfolio's files are left untouched.

**What the build does** (`scripts/build_site.py`), in order:
1. Copies `site/` into `SITE_DIR`.
2. Copies `results/web/*.json` over the sample data in `data/`, and `results/web/images/*.png` into `images/`.
3. Publishes every notebook that has been run (`notebooks/NN_*.ipynb` with saved outputs) as `notebooks/NN_*.html`, using nbconvert's "lab" layout, with the portfolio head links and back bar added. Notebooks not yet run are skipped.
4. Publishes `docs/FINDINGS.md` as `docs/FINDINGS.html` (the `markdown` package), with the back bar.
5. Checks every page for the back bar, favicon and noindex tag.

**The overview page** follows the Life Expectancy and Meat Price Explorer pages: a label line, title, lede and buttons; four stat cards; the hero chart; "The project in plain English"; "Key findings so far" as one card per finding with its notebook step; the notebook charts with captions; "Words used on this page"; "How it was done" as numbered steps; "The analysis, step by step" as one numbered card per notebook (linked once published); and "More". It shows real results only. A test checks that it quotes the same baseline as `results/web/baseline.json`, and another that it carries no sample numbers. The two experiment pages keep their tagged sample charts until notebooks 02 to 04 replace them.

**The presentation.** `presentation/build_deck.js` builds the deck as a native PowerPoint (editable text and charts, speaker notes on every slide) following `docs/PRESENTATION_PLAN.md`. `presentation/make_formats.py` turns that one file into everything published in `site/presentation/`: the `.pptx`, a PDF, every slide as a PNG (zipped), a single-file web page with slide controls and speaker notes that works offline, `cover.png`, and `deck.json` (slide count and file sizes). The overview's "The story, as a presentation" section links them, and a test checks its slide count and sizes against `deck.json`. Rebuilding needs Node (packages pinned in `presentation/package.json`), LibreOffice and Poppler; `presentation/theme.js` writes the deck's colors into the PowerPoint theme, so nothing outside the project is needed (Disaster-Recovery.md, Section 8). Claude rebuilds it as each notebook's slides are added; the published files are committed with the site.

**The evolution loop (`src/evolve.py`).** A model's settings are five "genes": model type (decision tree, random forest, extra trees), number of trees, maximum depth, minimum leaf size and feature share, 5,670 combinations in all (`SEARCH_SPACE`). Generation 1 is ten random settings. Each generation every model is scored with `evaluate()`, the best three survive unchanged, and seven children are made by `mutate()`, which moves one setting one step to a neighboring value (or switches the model type). Scores are cached by settings, so survivors are never retrained and the best score can never fall; 20 generations train at most 143 models. `generation_summary()` gives best, median and worst per generation, `best_settings()` returns the top model's settings (also from a saved CSV), `models_tried()` lists each distinct model once, and `to_web()` writes the site's `evolution.json`. One seed (42) makes the whole run repeatable.

**The search race (`src/race.py`).** Three searchers over the same `SEARCH_SPACE`: random guessing (`run_random`), the evolution loop (`run_evolution`, which calls `evolve()` with its `settings_scorer` hook), and Optuna's default TPE sampler (`run_optuna`). A `Tracker` gives each run its budget (default 50 distinct models); asking again for settings already tried is free. Every model uses `random_state=SEED`, so one score cache is shared by all runs and each model is trained once in the whole race. `race()` runs every method with every seed (42, 1, 2, 3, 4) and returns one row per model tried; `best_curves()`, `summarize()` and `to_web()` turn that into the notebook's tables and `search_compare.json`. With the same seed, random guessing and the loop share their first ten models by design.

**The collapse loop (`src/collapse.py`).** `Generator` fits one Gaussian mixture per cover type (up to 10 components, full covariance, on standardized features) and samples made-up plots, rounding the yes/no columns back to 0 or 1. `collapse_loop()` trains notebook 02's winner on generation 0 (real plots), then each generation fits a generator on the previous generation's training plots and trains on 15,000 made-up plots; `keep_real=0.5` replaces half with real plots drawn fresh each generation. It logs accuracy on the real held-out plots, diversity (spread of the ten measured features relative to the real data), elevation statistics and histogram, and recall per cover type. `to_web()` writes `collapse.json`, including `with_real_accuracy`.

**Charts.** Notebooks save charts with `save_web_chart(fig, name)` from `src/web_results.py` (150 dpi PNG, white background, site colors `SPRUCE`, `GRAY`, `AMBER`). The overview, the findings and the presentation all use these same files.

**Pages.** Plain HTML in `site/`. Every page carries, as the portfolio requires: the noindex meta tag, `/scott/backbar.css`, the four favicon links, and the `sx-backbar` block as the first thing in `<body>` with the crumb "Model Loop Lab". All links use absolute `/scott/` paths.

**Charts.** Each chart page loads Plotly, then `assets/charts.js`, then its own short script. The script calls `MLL.load("<name>")` to fetch `/scott/model-loop-lab/data/<name>.json` and `MLL.draw()` to render. Colors come from CSS variables, so light and dark mode both work.

**Sample data and the switch to real data.** Notebooks save results with `save_web_result(name, payload)` from `src/web_results.py`, which only accepts names the site reads (`baseline`, `evolution`, `search_compare`, `collapse`) and always marks the file `"sample": false` with today's date. Every data file has a `"sample"` field. While it is `true`, the page shows a "Sample data" notice next to the chart. Notebooks write real results to `results/web/<name>.json` with `"sample": false`. The build script copies those over the sample files, and the notice disappears. Nothing in the pages needs to change.

**Data file formats.**

| File | Read by | Main fields |
|---|---|---|
| `baseline.json` | overview, The loop works | `label`, `score`, `train_score`, `held_out_plots`, `training_plots`, `tree_depth`, `tree_leaves`, `seed`, `recorded` |
| `evolution.json` | overview, The loop works | `baseline {label, score}`, `generations [{gen, best, median, worst, top [{model, params, score}]}]` |
| `search_compare.json` | The loop works | `trials` (budget), `seeds`, `evolution`, `optuna`, `random` (median best-so-far accuracy after each model tried), `<method>_runs [{seed, best, tried}]` |
| `collapse.json` | overview, Where loops break | `classifier`, `generations [{gen, real_test_accuracy, with_real_accuracy, diversity, elevation_hist {bins, counts}}]` |

`tests/test_site_pages.py` checks these shapes, so a notebook that writes a bad file fails the tests.

**Shared scoring (`src/evaluate.py`).** Every experiment loads and scores data through this one file, so all numbers on the site are comparable:

| Function | What it does |
|---|---|
| `load_covertype()` | Downloads Covertype once into `data/` (about 11 MB), then returns a 20,000-plot sample, stratified so every cover type keeps its share |
| `make_split(X, y)` | 75% training plots, 25% held-out test plots, stratified, seed 42 |
| `evaluate(model, split)` | Trains a fresh copy of the model and returns accuracy on the held-out plots |
| `fit_predict(model, split)` | Same training, but returns the trained copy and its held-out predictions |
| `cover_type_report(y_true, y_pred)` | One row per cover type: plots, correct, recall, precision |
| `COVER_TYPES` | Names for cover types 1 to 7 (Spruce/fir, Lodgepole pine, ...) |

One seed (42) drives every random step, so rerunning a notebook gives the same numbers.

**Notebooks.** The project has four notebooks, one per milestone: `01_data_and_baseline`, `02_evolution_loop`, `03_search_race`, `04_model_collapse`. Many enhancements go into each one. Each notebook has: setup cell, then for every step a "What we're looking for" note, the code, its output, and "How to read it", "What it means", "What's next and why". To run one in PyCharm: open the `.ipynb`, pick the project's `.venv` as the kernel (top right), click **Run All**. To run a notebook from the terminal instead, saving every output into the file and stopping with a clear message at the first error: `.venv\Scripts\python -m nbconvert --to notebook --execute --inplace notebooks/<name>.ipynb`. The setup cell adds the project root to the import path, so `from src.evaluate import ...` works from inside `notebooks/`.

**Tests.** `python -m pytest` runs everything in `tests/`. `pytest.ini` puts the project root and `scripts/` on the import path. Current coverage: the build script, the portfolio rules on every page, the shape of every data file, and `src/evaluate.py` (sampling keeps class shares, splits don't overlap, scoring is repeatable and never changes the model passed in). The evaluate tests use a small made-up dataset, so they never download Covertype.

---

## Decisions

One row per significant choice. Added 2026-12-18 under the IntelliDec Project Documents Standard (version 9); the earlier rows are taken from the "Decisions" notes and "Why" lines in Part 4, where each choice was first recorded. Where the options or the reason weren't written down at the time, the row says "Not recorded". "Revisit if" is written now, looking forward.

| Date | Decision | Options considered | Why | Revisit if |
|---|---|---|---|---|
| 2026-11-15 | A static HTML site under schirko.com/scott | A Streamlit app (the original plan) | No extra server; matches Meat Price Explorer; follows the portfolio's "Adding a project" guide | The live demo (M7, E-018) is built and needs a server |
| 2026-11-15 | Plotly basic bundle 2.35.3 from cdnjs | The full Plotly bundle | The full bundle is several times larger, and only line and bar charts are needed | cdnjs is blocked or changes the file; local hosting (E-019) is done |
| 2026-11-15 | Charts read JSON files, not numbers written into the pages | Numbers typed into the HTML | Notebooks update the site without anyone editing HTML | Never, unless the site moves to a framework |
| 2026-11-15 | A stratified 20,000-plot sample, 75/25 split, seed 42 | A plain random sample; the full 581,012 plots: Not recorded | Cottonwood/willow is under 0.5% of plots, and a random sample could leave almost none; notebooks run in minutes | A result needs more rare-type plots, or more computing time becomes available |
| 2026-11-15 | `evaluate()` trains a fresh clone of the model | Not recorded | The same settings always get the same score, and nothing carries over between runs; the loop depends on it | Never |
| 2026-11-15 | Accuracy as the single score | Per-class scores (kept as an option) | Easy to explain ("correct on 86 of every 100 plots") | The rare cover types become the main question (they are reported beside accuracy already) |
| 2026-11-16 | Four notebooks, one per milestone; the baseline goes into notebook 01 | A separate baseline notebook | Each notebook answers one question, and the site and deck follow the same order | A fifth question is added |
| 2026-11-16 | Training score shown next to the held-out score; recall and precision per cover type | Not recorded | The gap shows overfitting, which the loop can fix; overall accuracy is dominated by the two common types | Never |
| 2026-11-16 | The baseline gets its own results file; `save_web_result()` refuses unknown names and forces `"sample": false` | Keeping the baseline inside `evolution.json` | The site can show the baseline as soon as notebook 01 makes it; a typo or a sample file can't be published by mistake | A new results file is needed (add its name) |
| 2026-11-16 | Run notebooks from the terminal with nbconvert when it matters | PyCharm's Run All only | Two PyCharm runs stopped after Step 4 without recording an error; nbconvert saves every output and stops with a clear message | Never; PyCharm stays fine for everyday runs |
| 2026-11-16 | This project never writes `scott/index.html` or `scott/styles.css` | Not recorded (a portfolio rule) | The portfolio project owns them; card changes go to the owner as text | The portfolio project changes its rules |
| 2026-11-20 | Five settings in the loop, including feature share | The four settings in the plan | Feature share makes a forest's trees differ and is one of the settings that matters most | A new model type is added |
| 2026-11-20 | Survivors are never retrained (scores cached by settings) | Not recorded | Saves time and guarantees the best score never falls, so any rise is the loop's doing | Never |
| 2026-11-20 | Generation 1 shown as a dot chart | Bars | Bars on an axis that doesn't start at zero would exaggerate the gaps | Never |
| 2026-11-20 | Presentation published from part 1 on, growing with each notebook | Waiting until all notebooks were done | The other portfolio projects let visitors view and download their decks | Never |
| 2026-11-20 | Deck in Cambria and Calibri; dark slides for the title and section openers | Not recorded | Both fonts ship with Office, so the PowerPoint looks the same on any PC | The deck moves to a format that embeds fonts |
| 2026-11-27 | The race: 50 models per run, five seeds per method | One run of 200 models per method | Notebook 02 showed one seed is luck; 15 runs of 50 take about 20 minutes where 3 runs of 200 would take over an hour | A clear winner needs more models to show |
| 2026-11-27 | The collapse loop uses notebook 02's winner as its classifier and adds a half-real-data run | Not recorded | Not recorded | A different classifier is to be tested |
| 2026-11-27 | A Gaussian mixture generator, one per cover type | Not recorded | Not recorded | A stronger generator is wanted, to test whether collapse still happens |
| 2026-11-28 | Disaster recovery document kept current by tests; every package pinned; the deck's theme step moved into the project | Not recorded | The owner asked whether the project could be re-created from scratch, and it could not reliably | Never |
| 2026-12-08 | A build guard that stops if any file directly in `scott/` changes | Relying on the rule alone | The portfolio project reported overwrites (B-009); a guard makes the rule enforceable | Never |
| 2026-12-10 | Status files in the shared format, in `docs/` | Not recorded | IntelliDec Desk edits them only in that format | The Desk's format changes |
| 2026-12-10 | Keep the folder, site path and `SLUG` as `model-loop-lab` after the repo rename | Renaming the folder too | The build's `SITE_DIR` check, every command and the live URL use the lower-case name | Never |
| 2026-12-27 | Adopt IntelliDec's coding baseline, with three written exceptions to its Ruff rules | Only the baseline's own rules (and `# noqa` on every line instead) | `random.Random(seed)` drives the method, not security (S311 in `src/evolve.py`, `src/race.py`, tests); notebook charts pair equal-length lists and notebook 03 shows the budget error on purpose (B905, BLE001 in notebooks) | Ruff's rules change, or a notebook becomes code that other code imports |
| 2026-12-24 | Serve Plotly from the site (`site/assets/`) instead of cdnjs, and keep every page script in a file | Subresource Integrity on the cdnjs link (its hash couldn't be confirmed against the file from here); leaving it as it was | No script runs from another site, visitors' browsers no longer contact cdnjs, and the pages work under a strict Content-Security-Policy; the file comes from the npm package already pinned for the deck | A newer Plotly is wanted (copy the new file and rename it with the version) |
| 2026-12-18 | All project documents in `docs/`; Disaster-Recovery's PC rebuild moved to the Fallback Guide | Keeping the two in the project root; keeping the steps in both documents | The standard's documents folder is `docs/`; one place for each set of steps | The standard changes |

---

## Part 4. Development log

Newest first. Every addition, removal or change goes here. Each entry says what was built, why, and how it was checked; this log is both the standard's Steps and its Change log.

**How each change is checked.** Unless an entry says otherwise:
- the full test suite is run on the PC before the commit (`.venv\Scripts\python -m pytest -q`);
- every file Claude writes to the PC has its size confirmed there afterwards (B-007, B-008);
- every number in notes, pages and slides is checked against the notebook's saved output;
- pages are built and opened before publishing.

### 2026-12-30: Dependabot alert #4 (bleach) dismissed (E-078)

GitHub reported a new Moderate alert on the 2026-12-30 push. `pip-audit` on `requirements-lock.txt` (Claude's workspace) found it: bleach 6.4.0, GHSA-g75f-g53v-794x, CPU exhaustion in `bleach.linkify(..., parse_email=True)`, with no fixed release. bleach comes in with nbconvert, and nbconvert's code calls only `bleach.clean()`, so the weak function is never run. The owner opened the alert on GitHub, confirmed it names bleach, and dismissed it as "Vulnerable code is not actually used". Security.md (section 4 table, S21, change history) updated; the monthly `pip-audit` (E-060) will show a fixed release. Claude first tried to open the alert in the built-in browser, which isn't signed in to GitHub; the sign-in was refused and nothing was changed, and dismissing alerts stays an owner step.

### 2026-12-30: This project's rules added to the Claude instructions (E-079, E-074)

The owner added a "This project" line ("a portfolio project, not a business") and a "This project's own rules" block to the Claude project instructions, taken from E-079: the Schirko repo boundary, calling `.venv\Scripts\python`, no notes before a real run, the six-part notebook step, text-only notebook edits, the repo and folder names, and no inline or outside scripts. The rules stay in the Learning Guide, section 7, with their reasons. E-079 closed; E-074 closed for this project (the shared line is the Desk's). No open Desk letters (checked 2026-12-30). Instructions version unchanged (17).

### 2026-12-30: Instructions review answered; credits.csv added; four Desk items

**Why:** the owner asked for a comparison of the shared instructions text (version 17) with this project's instructions, feedback on the text and on the Project Documents Standard (version 14), and the gaps against the standard. The new text matched the current instructions word for word, so nothing in the instructions box was lost. This project's own rules live in the Learning Guide, section 7; the owner was given the ones worth a "This project" heading (portfolio-repo ownership, calling `.venv\Scripts\python`, no notes before a real run, the six-part notebook layout, text-only notebook edits, the repo and folder names, no inline or outside scripts).

**What changed:**
- `docs/credits.csv` (standard 3.13), the one gap found: the Covertype data (CC BY 4.0, checked on its UCI page 2026-12-30), Plotly (MIT, from the file's own header) and the Newsreader and Public Sans fonts (SIL Open Font License 1.1). Listed in Disaster-Recovery.md, Section 3.
- Four Desk items from the feedback: E-074 (say which kind of project), E-075 (business-only documents), E-076 (Disaster-Recovery wording), E-077 (a shared rule for publishing into another project's repository).
- `docs\code-reviews\` is not created yet: it starts with the first review letter.

**How it was checked:** the full suite passed (107 tests, including the recovery-document check that every listed file exists); the credits file reads as CSV with four rows.

### 2026-12-27: Every overview number pinned by a test (E-069); deploy keys checked (E-062)

**Why:** the coding baseline (item 10) asks that numbers on pages come from saved results. The overview had about 60 typed numbers; only the baseline, the race's middle runs and the collapse's end points were checked by a test.

**What was built:** `tests/test_overview_numbers.py`, seven tests. Each works out a number again from `results/web/*.json`, `results/evolution_log.csv` or `results/collapse_log.csv` and looks for it, in the page's own words, on `site/index.html`:
- baseline: 77.2%, 100% on training plots, 33 questions, 2,341 final answers;
- evolution: 87.3% / 87.26%, generation 1's 87.20%, 38 of a possible 143 models, mistakes 1,141 to 637 (44% fewer), 26 of 37 distinct models beating the baseline, the extra-trees median and the random-forest best;
- race: each method's range and middle run, and the 20-model comparison;
- collapse: the 15.6-point first copy, 64.36% after ten generations, the half-real range, the 10/25/50/75% real-share end points, the 99% to 100% spread, and the cover-type falls (Cottonwood/willow 47.8% to 8.7%, Aspen, Douglas-fir);
- real plots alone: "0.8 to 1.3 points" and "78.6% against 77.6%" (the mixed run averaged over generations 1 to 10, as notebook 04 does).

**Left over:** notebook 01 doesn't save the majority-class guess (48.8%) or the plain tree's per-type scores, so those overview numbers can't be checked from saved results yet. They were added to E-068, which already re-runs notebooks.

**How it was checked:** the new tests pass; changing "78.6%" to "78.5%" on the page made `test_real_only_numbers` fail, then the page was restored; the full suite passed (107 tests) and Ruff reported nothing (Claude's workspace, Python 3.13, locked packages).

**Also:** the owner checked the repository's deploy keys on GitHub: none are set. E-062 closed and security checklist S46 marked Done (Security.md: 11 Done, 4 Partly).

### 2026-12-27: Instructions versions 16 and 17; Docs standard 14 (Technical Design, coding baseline)

**Why:** three letters from IntelliDec Desk (2026-12-25 and 2026-12-26).
- Instructions version 16: Technical-Design.md, agents and skills, letters with attachments, secrets in Coolify or a git-ignored .env.
- Instructions version 17: the coding baseline, and Technical-Design.md for every project with code.
- Copying the Claude project's .md files: there were none. The Claude project on claude.ai has no files, so nothing was copied.

**Technical-Design.md (new, template version 4):**
- an overview and one architecture diagram (Mermaid);
- the data files and the commands;
- 15 business rules, each with the test that proves it (BR-15 only partly: E-069);
- the key decisions, pointing to the Decisions table;
- quality, including how the project meets each baseline item;
- an empty code review log, ready for Local-LLM-Lab's first review.

**Coding baseline adopted** (IntelliDec Desk's `Coding-Baseline.md`; docs standard 3.20):
- **New files:**
  - `.pre-commit-config.yaml` and `baseline/run_tests.py`, `check_notebooks_ran.py`, `rerun_notebooks.py`, copied from the Desk with Unix line endings;
  - `pyproject.toml` with the Ruff rule set and three exceptions, each with its reason (Decisions row, 2026-12-27);
  - `requirements-dev.txt` (Ruff 0.17.8, pre-commit 4.7.0, pip-audit 2.10.1, plus the pinned test and notebook tools).
- **Hooks run once over everything:** Ruff's safe fixes and formatting changed 22 files (the four notebooks' code cells, `src/`, `scripts/`, `tests/`, `make_formats.py`): sorted imports, removed unused imports, newer syntax, line wrapping. Nothing changed what the code does.
- **The 19 findings left after that were fixed or explained, so Ruff now reports nothing**, and no "old code" task is needed:
  - a dict literal in `make_model`;
  - `raise ... from None` in `run_optuna`;
  - a direct return in `add_portfolio_chrome`;
  - `strict=False` on three deliberate pairwise `zip`s in tests;
  - `# noqa` with reasons on `make_formats.py`'s two fixed subprocess calls;
  - the S311, B905 and BLE001 exceptions in `pyproject.toml`.
- **Notebooks:**
  - Notebooks 01 to 03 pass the notebook check.
  - Notebook 04's execution counts skip numbers after its last PyCharm run, so it is re-run once with nbconvert before the formatting commit (E-070). The results don't change: the seeds are fixed.
  - None is listed as unable to re-run; notebook 03, the longest, takes about 16 minutes.
- **Tests:** new checks in the recovery tests that the baseline files, `requirements-dev.txt` and Technical-Design.md are listed and pinned.
- **Seeds and page numbers:** two gaps filed, E-068 (seeds not recorded in two result files) and E-069 (typed numbers on the overview not all pinned by tests).
- **Monthly routine:** added to the Training Guide's Upkeep. The first pip-audit ran 2026-12-24: Pillow only, E-059. The first notebook re-run is the owner's, with the setup in E-070.

**Other v16 and v17 items:**
- **Agents and skills:** none built. The publish cycle is proposed to the Desk as one shared skill (E-071). Recorded in the Learning Guide's new section 6, which also names the notebooks folder.
- **Status bullets:** four bullets from now on.
- **Fits as written:** the secrets rules (this project has no secrets), live data (none), artifacts (none in use) and docs/images (no document charts yet).

**Docs standard 9 → 14:**
- Versions 10 and 11: already met. The task list format is in place, the project is of the "project" kind, and the Case Study is optional, so none is kept.
- Versions 12 and 13: Technical-Design.md.
- Version 14: the coding baseline.

E-067 closed.

**Checked:**
- In Claude's workspace, a fresh clone with the locked packages (Python 3.13) and today's changes ran all 100 tests, all passing.
- `ruff check` and `ruff format --check` report nothing.
- The notebook check passes notebooks 01 to 03.
- gitleaks 8.30.1 found no leaks in a full-history scan of all 29 commits, or in the working files (Security.md S35).

### 2026-12-24: IntelliDec security checklist (version 3) and instructions version 15

**Why:** two letters from IntelliDec Desk.
- The security checklist letter (2026-12-22): work through the checklist's 53 items and record them in `Security.md`.
- The instructions letter (2026-12-23): apply version 15 of the project instructions.

**Security checklist recorded** (new section at the end of `docs/Security.md`; nothing before it removed):

| Status | Count |
|---|---|
| Done | 9 |
| Partly | 6 (S11, S17, S20, S24, S34, S46) |
| Not yet | 0 |
| Doesn't apply | 22 |
| Shared | 16 |

Most Shared items are schirko.com's, which serves the pages; a "Hosted by" line above the tables says so once.

**Checked, not from memory (2026-12-24):**
- `pip-audit` on `requirements-lock.txt`: only Pillow, with no fixed release (E-059).
- Every pin compared with the latest release (E-060).
- The git history scanned for secrets with the checklist's two pattern searches: 27 commits, nothing found.
- A fresh clone with the locked packages ran the full suite: 98 passed (restore test part 1, Disaster-Recovery Section 13).
- Every page's scripts listed; the four real notebooks searched for local paths after the new filter.

**Fixed during the review:**
- **Plotly served from the site.** `site/assets/plotly-basic-2.35.3.min.js` is copied from the pinned npm package, so no script loads from cdnjs (S24; Decisions row).
- **No inline scripts or handlers on the project's pages.** The chart code moved into `site/assets/loop.js` and `collapse.js`, and the overview's 14 image `onerror` handlers into `figures.js` (S11). New test: `test_pages_load_no_outside_scripts_and_no_inline_script`.
- **B-011:** published notebooks leave out library warnings, which named local folders. Done by `without_warnings()` in `scripts/build_site.py`, with a new test, `test_published_notebooks_leave_out_warning_messages`.
- **The local preview server** now binds to 127.0.0.1 (S53). It listened on every network address before.
- **Before-push check:** gained the secret-pattern line (S45).
- **Incident plan:** a one-line section pointing to Disaster-Recovery Section 12 (S37).

**New open items:**
- E-060: monthly package review;
- E-061: inline scripts in the published notebook pages;
- E-062 (Owner): confirm the repository's deploy keys and tokens.

E-019 now covers only the fonts.

**Instructions version 15 applied:**
- `docs/Site-Milestones.md` records `Instructions: 15` and `Security checklist: 3`.
- `Enhancements-and-Bugs.md`: the Closed table gains a Closed date column, filled from each row's own date; every row had one.
- Disaster-Recovery Section 7 links to the shared server document (`Shared-Infrastructure-Recovery.md`) for the VPS and Coolify.
- The Learning Guide's rules section is renamed "Rules for working on this project".
- Nothing else in version 15 changes this project: it has no artifacts, Claude Docs, proxy login, admin address or container.

**Checked:** the build and page tests (39) and the recovery tests pass in Claude's workspace; both chart pages and the overview were opened in a browser with the local Plotly, with no script errors.

**Published and checked live (2026-12-24, commits 1e0e208 and e755b5b):**
- On schirko.com, both chart pages load only the site's own scripts, and all their charts draw (2 and 4).
- Notebooks 01 and 03 show no local paths.
- B-011 closed; S17 Done (now 10 Done, 5 Partly).

### 2026-12-22: Security alerts from GitHub (Dependabot)

**Why:** GitHub reported two high and one moderate alert on the repository's packages.
**What they were and what was done:**
- **#1 and #2, `image-size` (High):** infinite loops in its ICNS, JXL and HEIF readers. It comes in only through pptxgenjs, the deck builder, whose newest release still asks for the affected 1.x line. Fixed by an npm "override" holding `image-size` at 2.4.0 (`presentation/package.json`); the lock file was refreshed, and only `image-size` changed (its old helper `queue` dropped out). It was never reachable: pptxgenjs's code doesn't load image-size, and the deck reads only the project's own PNG charts.
- **#3, Pillow (Moderate):** a crash in ImageMath division with a crafted TIFF. No fixed release exists yet (13.0.0 is the newest on PyPI). Not reachable: Pillow only saves the project's own charts. It is left pinned and recorded as open item E-059, to raise when a fix ships.

**Changed:**
- `presentation/package.json` and `presentation/package-lock.json`;
- `docs/Security.md`, which gets a table of the alerts;
- Disaster-Recovery;
- new test `test_node_overrides_are_pinned_and_documented`.

**Checked:**
- `npm audit` finds 0 vulnerabilities;
- a test deck with a chart image builds with the override;
- the recovery tests pass.

**On GitHub:** alerts #1 and #2 close by themselves after the push. Alert #3 is dismissed by the owner as "Vulnerable code is not actually used".

### 2026-12-19: Milestones link in the back bar

**Why:** the portfolio project asks every project's back bar (the dark strip at the top of each page) to link its milestones page.
**Changed:**
- the five source pages in `site/` and the build's `BACKBAR` (used on published notebooks and the findings page) now read Notebooks · Milestones · Code;
- new test `test_back_bar_links_to_the_milestones_page`;
- Site Plan and Users Manual updated.

**Checked:** page and build tests pass in Claude's workspace.

### 2026-12-19: E-038 written up (Harmful, or just useless?)

**Result:** the run on the PC (2026-12-18) shows the made-up plots never helped. At every share, the same real plots alone beat the real plots with made-up ones added:

| Real share | Real plots only | With made-up plots |
|---|---|---|
| 10% | 74.36% | 73.28% |
| 25% | 78.59% | 77.64% |
| 50% | 83.03% | 81.73% |
| 75% | 85.43% | 84.59% |

Each mixed average is below the lowest of its three real-only draws. Most of Step 8's cost was simply having fewer real plots: for a quarter real, 8.7 points from fewer plots and about one from the made-up ones.

**Written:**
- Notebook 04, Step 9: "What it means" and "What's next" added to the executed notebook (markdown cells only; code cells checked unchanged, so the saved outputs stay valid) and to `scripts/make_nb_04.py`.
- Notebook 04's summary gets a new row, and the closing paragraph is reworded. The intro now says "the owner's PC" (rule 13).
- `docs/FINDINGS.md`: finding 19 and its row in the summary table.
- The overview: a new key-findings card. The collapse page: a sentence in "How little real data is enough?". The notebook list: "Ten steps". Disaster-Recovery: Section 11 numbers.
- Fixed while there:
  - B-010: the overview's "More" list no longer mentions sample data;
  - B-012: the collapse page's description no longer says the data loses variety.
- E-038, B-010 and B-012 closed. The deck slide for finding 19 is E-056.

**Checked:** every number in the notes was compared with the notebook's saved Step 9 output and `results/collapse_real_only.csv`, and the chart was opened.

### 2026-12-19: E-055 milestone line and plan page

**Why:** the portfolio project now tells employers that every project runs on a written plan of milestones and that the data work is in notebooks. It asked each project page for a milestone line near the top, linked to a list of milestones, and for a notebook index (2026-12-20 request).
**Added:**
- `scripts/build_site.py`: `read_milestones()` reads the table in `docs/Site-Milestones.md`, dropping anything in [brackets] (item numbers and notes) and marking a milestone optional when its bracket says so. `milestone_line()` gives "8 of 9 milestones done · Next: Live "run more generations" demo on the VPS (optional)". `milestone_table()` builds the plan page's table. `fill_milestones()` replaces the text between `<!-- milestone-line -->` and `<!-- milestone-table -->` markers on every published page. It runs at each build, so the site always matches the file, including changes made by IntelliDec Desk.
- `site/index.html`: a "Plan" line under the byline, linking to the new page.
- `site/milestones/index.html`: "The plan": every milestone with its status and done date, with the portfolio's head links, back bar and noindex tag, and absolute `/scott/` links.
- `site/assets/site.css`: styles for the line and the table. The # column is hidden on phones so the dates fit.
- Tests:
  - `test_read_milestones_drops_internal_detail`;
  - `test_build_fills_the_milestone_line_and_table`;
  - `test_the_real_milestone_file_reads_cleanly` (every Done milestone has a done date);
  - `test_overview_links_to_the_milestones_and_notebooks` (the line sits above Key findings, and the notebook index lists every notebook).

**Notebooks:** `notebooks/index.html` already existed with a description of each notebook, so the card's Notebooks button points there. The overview has no `#notebooks` section; its notebook cards are under `#analysis`.
**Documents:**
- Disaster-Recovery: Section 3 (new page), Section 10 (card fields), Section 11 (checks);
- Site Plan, Users Manual and Training Guide;
- E-055 closed.

**Checked:**
- the new tests and the existing build and page tests pass in Claude's workspace;
- a build of the real `site/` with the real milestone file was opened at desktop and phone width.

**Published:** with the E-038 build (same day).

### 2026-12-18: Project Documents Standard version 9 adopted

**Why:** IntelliDec Desk checked the project's documents against its Project Documents Standard (version 9, read from `B:\Development\Python\IntelliDec-Desk\docs\Project-Docs-Standard.md`) and found duplicate status files and missing documents.
**Duplicates merged:** the project root still held the pre-conversion copies of `Site-Milestones.md` and `Enhancements-and-Bugs.md` beside the `docs/` copies, because the `git rm` after the 2026-12-10 conversion wasn't run. Checked ID by ID: every item, milestone and change-history row in the root copies was already in `docs/` (the history in this guide). The one thing only the root copy had, the notebooks overview table, was added back to the end of `docs/Enhancements-and-Bugs.md`. No item was renumbered. The root copies were removed with `git rm`.
**Moved with `git mv`, history kept:** `Beginning-End-Development-Guide.md` and `Disaster-Recovery.md`, from the project root into `docs/`. Links updated in `README.md`, `docs/Site-Milestones.md`, `docs/Enhancements-and-Bugs.md` and Disaster-Recovery itself, and in the comments of `presentation/build_deck.js` and `presentation/make_formats.py`. `tests/test_recovery_docs.py` now reads `docs/Disaster-Recovery.md`, and a new test (`test_project_documents_live_in_docs_only`) checks that every standard document exists in `docs/`, is listed in Disaster-Recovery Section 3, and has no copy left in the root (suite 90).
**New documents in `docs/`:**
- `Project-Brief.md`;
- `Learning-Guide.md`, with "Rules for working on this app" (renamed "Rules for working on this project" on 2026-12-24) and a list of the extra files (FINDINGS.md, PRESENTATION_PLAN.md, the notebook generators);
- `Security.md`;
- `Fallback-Guide.md` (Disaster-Recovery's Section 4 moved there; Section 4 now links to it);
- `Training-Guide.md`, with Upkeep;
- `Site-Plan.md`, `Users-Manual.md` and `Pre-Launch-Checklist.md`, since the site is published.

The Brief, the Site Plan and the Checklist are marked "written after the fact".
**New sections:**
- this guide: Overview, Tech stack (Part 1 extended), Decisions, and "How each change is checked";
- Disaster-Recovery: Section 12, Emergency plan, and Section 13, Restore tests.

**Roles, not names:** the owner's name was replaced with "the owner" in every document and the README (standard rule 13). Paths and URLs that contain a name were kept (Desk item E-039). The published pages and the deck still name the owner on purpose (Desk item E-040).
**Status:** `docs/Site-Milestones.md` Current Status gains `Docs standard: 9` and `Instructions: 8`.
**New open items:**
- Desk feedback E-039 to E-045;
- items for the owner E-046 to E-050;
- checks E-051 to E-054;
- bugs found while writing: B-010 (stale "sample data" sentence on the overview), B-011 (local paths in two published notebooks), B-012 (outdated description on Where loops break).

**Checked:**
- the recovery tests were run against the new layout in Claude's workspace;
- every test, file and setting the new documents name was read in the source;
- the notebooks' saved outputs were searched for paths and names;
- the full suite is to be run on the PC after the `git mv` (commands given to the owner).

### 2026-12-10: GitHub repo renamed Model-Loop-Lab

**Found:** the repo is now `schirko/Model-Loop-Lab` on GitHub (it was `schirko/model-loop-lab`); the PC's `origin` still pointed at the old URL, which GitHub redirects.
**Changed:** `scripts/build_site.py`: new `REPO_URL` constant for the back bar's Code link on published notebook and findings pages (it had reused the site folder name `SLUG`, which stays `model-loop-lab`). Code links updated in `site/index.html` (three), `site/loop/index.html`, `site/collapse/index.html`, `site/notebooks/index.html` (two), `presentation/build_deck.js` (slide 31 and appendix A4; every presentation format rebuilt, sizes unchanged), `docs/PRESENTATION_PLAN.md`, `docs/Site-Milestones.md` and `Disaster-Recovery.md` (the clone command now names the folder `model-loop-lab` so local paths and the build's `SITE_DIR` check still work, and the card's Code URL). New test `test_github_links_use_the_repo_name` (suite 89). Unchanged on purpose: the local folder, the site path `schirko.com/scott/model-loop-lab/`, the `SLUG`, and older log entries here, which record the name as it was then.
**On the PC:** `git remote set-url origin https://github.com/schirko/Model-Loop-Lab.git`.
**Portfolio card:** its Code URL changes to https://github.com/schirko/Model-Loop-Lab (passed to the portfolio project by the owner).

### 2026-12-10: Status files converted to the shared format

**Why:** IntelliDec Desk can show this project's status files but only edits them in the shared format.
**Moved:** `Site-Milestones.md` and `Enhancements-and-Bugs.md` from the project's main folder into `docs/` (both now in `docs/`, beside `FINDINGS.md` and `PRESENTATION_PLAN.md`). Links updated in `README.md`, `Disaster-Recovery.md` (file inventory) and this guide. `docs/Site-Milestones.md` links to `../Disaster-Recovery.md` and `PRESENTATION_PLAN.md`. No other file in the project, the build or the tests refers to them, and the build still publishes only `docs/FINDINGS.md` to the site.
**`docs/Site-Milestones.md`:** now starts with "## Current Status" (Status: Done, updated 2026-12-10, summary: all required milestones done and live, optional extras continue) and one table: # | Milestone | Status | Target date | Done date. Old statuses mapped: "Done", "Done (baseline 77.2%)" and the like → Done; "Done early" (M5) → Done; "Planned" (M7) → Planned. Each old status note and the old "Enhancement items" column moved into brackets after the milestone name. No target dates were ever set, so that column is a dash. Done dates come from the change history: M0 2026-11-15, M1 2026-11-16, M2 2026-11-25, M3 and M4 2026-11-28, M5 2026-11-20 (published early with the overview rebuild), M6 2026-11-28 (card set to Live), M8 2026-11-30. The old "Status key" (Done, In progress, Next, Planned) was dropped for the five shared statuses; the notebook table became a short list so the file has one table; the goal and the per-milestone detail sections stay below the table. M4's item list gains E-037 (recorded as added to M4 on 2026-12-09).
**`docs/Enhancements-and-Bugs.md`:** one "## Open" and one "## Closed" table, columns # | Type | Description | Priority, all 47 numbers kept (B-001 to B-009, and every E- number). Type from the prefix: this project uses E- for enhancements and B- for bugs, so those became Enhancement and Bug. Open: E-038 (In progress), E-018, E-019, E-034 (Open). Closed: every bug and every done enhancement. Columns the new tables don't have went into brackets at the end of each description: for bugs, found and fixed dates and how it was fixed; for enhancements, the notebook or area it belongs to, the milestone, the old status and the done date. Closed items had no priority, so it is a dash. The old "Notebooks" status table was dropped there (the same information is in Site-Milestones.md) and E-038 is now marked as notebook 04 (it had been listed under notebook 02's heading by mistake).
**Moved here:** the change-history tables that ended both files, below.

#### Former change history of Site-Milestones.md

| Date | Change |
|---|---|
| 2026-12-09 | E-037 added to M4: a quarter real data stops the collapse. |
| 2026-12-08 | Portfolio rule restated and enforced by a build guard (B-009). |
| 2026-11-30 | M8 done: the presentation covers all four notebooks (34 slides, every format). All required milestones are done; only the optional M7 live demo remains. |
| 2026-11-28 | M3 and M4 done: all four notebooks finished and published; no sample data left. Card set to Live (E-021). Left: notebook 02 to 04 slides in the deck (E-026). |
| 2026-11-28 | Disaster recovery added (E-036): `Disaster-Recovery.md` re-creates the whole project, site and card from scratch, and is updated with every item. |
| 2026-11-27 | M3 and M4 started: notebooks 03 and 04 written and tested on stand-in data. |
| 2026-11-25 | M2 done: notebook 02 finished and published (E-025). Portfolio screenshot retaken (E-035). The card can say Live once notebooks 03 and 04 replace the last sample data (M3, M4) and the deck covers them. |
| 2026-11-24 | M2: notebook 02's full run done (E-010). The loop beat the baseline by 10.1 points but levelled off at generation 3. |
| 2026-11-20 | M2 started: the evolution loop (`src/evolve.py`) and notebook 02 Steps 1–4 (E-009). |
| 2026-11-20 | Presentation part 1 published (13 slides, all formats) and linked from the overview; the deck now grows with each notebook instead of waiting for M8. |
| 2026-11-20 | Overview page rebuilt to walk through the notebooks with real results only; notebooks and findings now published as web pages, so M5 is done early. |
| 2026-11-20 | M8 plan rewritten as a full slide-by-slide presentation plan, `docs/PRESENTATION_PLAN.md`, walking through every notebook and step. |
| 2026-11-19 | Added M8: a presentation in HTML, PowerPoint and PNG, built after all other milestones. |
| 2026-11-16 | M1 done. Baseline 77.2% (default decision tree, 100% on training plots). Weakest: Aspen 44%, Douglas-fir 52%. |
| 2026-11-16 | E-023 done: baseline saved for the site. Only E-024 (real run) left in M1. |
| 2026-11-16 | E-007 done: baseline steps added to notebook 01. |
| 2026-11-16 | Reorganized around four notebooks, one per milestone M1 to M4. Notebook 01 (data and baseline) started. |
| 2026-11-15 | M1 started: `src/evaluate.py` done and tested. |
| 2026-11-15 | Site live at schirko.com/scott/model-loop-lab with sample data, portfolio card added. |
| 2026-11-15 | M0 done: first commit pushed to GitHub on `master`. |
| 2026-11-15 | Created. Plan moved from a Streamlit app to a static HTML site published under schirko.com/scott. M0 front end built. |

#### Former change history of Enhancements-and-Bugs.md

| Date | Change |
|---|---|
| 2026-12-09 | E-038 started: do made-up plots harm the model, or add nothing? (notebook 04 Step 9). |
| 2026-12-09 | E-037 done: a quarter real data stops the collapse; more real data is always better. Deck now 35 slides. |
| 2026-12-09 | E-037 started: how little real data stops the collapse (notebook 04 Step 8). |
| 2026-12-08 | B-009: portfolio `index.html` overwrite report checked; build guard and 2 tests added (suite 85). |
| 2026-11-30 | E-026 done: the presentation tells the whole story, 34 slides (30 plus a 4-slide appendix), all formats rebuilt. Every required item is done. |
| 2026-11-28 | E-011 to E-014 done: notebooks 03 and 04 finished and published, notes written from the real runs, no sample data left on the site. E-021: card text for Live given to the owner; new card screenshot. |
| 2026-11-28 | E-036 done: `Disaster-Recovery.md` and the recovery rule. Notebooks 03 and 04 have been run on the PC; their notes (E-012, E-014) are next. |
| 2026-11-27 | E-011 and E-013 written: notebooks 03 and 04, `src/race.py`, `src/collapse.py`, 16 tests (suite 76). The race uses a 50-model budget with five seeds instead of one 200-model run. |
| 2026-11-25 | E-025 done: notebook 02 finished. Winner 637 mistakes vs 1,141; Douglas-fir +26 points; Aspen 51%; Cottonwood/willow down; training gap 22.8 → 12.7 points. E-035: portfolio screenshot retaken. **To reach Live:** E-026 (02 slides), E-011/E-012 (notebook 03), E-013/E-014 (notebook 04), then E-021. |
| 2026-11-24 | E-010 done: notebook 02's full run. Best 87.26% (+10.1 points over the baseline), reached in generation 3 and never beaten; only 38 models trained because the loop kept repeating settings. |
| 2026-11-20 | B-008 found and fixed: E-010's files had reverted on the PC; rewritten and verified. |
| 2026-11-20 | E-010 code written; generation 1's real result (3 of 10 random models beat 77.2%, best 87.2%) written into Step 4. The site's loop table gains a feature-share column. |
| 2026-11-20 | E-009 done: evolution loop code and notebook 02 Steps 1–4. Recall chart now marks amber only for cover types more than 5 points below the overall score, matching the deck. Tests now 56. |
| 2026-11-20 | Presentation part 1 published in all formats and linked from the overview (E-027 to E-029). The deck now grows with each notebook (E-026). Tests now 44. |
| 2026-11-20 | Overview rebuilt (E-031), notebooks and findings published as web pages (E-015, E-032), notebook 01 charts (E-033). E-015 moved forward from M5. Tests now 41. |
| 2026-11-20 | Full presentation plan written (`docs/PRESENTATION_PLAN.md`); added E-030. |
| 2026-11-19 | Added E-026 to E-029 for the M8 presentation. |
| 2026-11-16 | Notebook 01 done (E-024): M1 complete. B-006 and B-007 found and fixed. |
| 2026-11-16 | First real run of notebook 01: baseline 77.18%. B-005 found and fixed. |
| 2026-11-16 | E-023 done. Test suite now 33 tests. |
| 2026-11-16 | E-007 done. Test suite now 28 tests. |
| 2026-11-16 | Reorganized around four notebooks. Enhancements are now the tasks that build each notebook and the site, grouped by notebook. Notebook 01 renamed `01_data_and_baseline.ipynb`; the baseline (E-007) goes into it instead of a separate notebook. Added E-022 to E-025. |
| 2026-11-15 | E-008 done. Test suite now 26 tests. |
| 2026-11-15 | Site published with sample data; portfolio card and screenshot added by the portfolio session (E-016, E-017, E-020). Added E-021. |
| 2026-11-15 | E-006 done (first push). Publishing to the Schirko repo split out as E-020. |
| 2026-11-15 | Created with the M0 front end. B-001 to B-004 found and fixed during the first render check. |

### 2026-12-09: E-038 harmful or just useless? (code)

**Why:** Step 8 showed every share of made-up data costs accuracy, but a smaller real share also means fewer real plots, so it could not say whether the made-up plots harm the model or just add nothing.
**Added:** `real_only_scores()` in `src/collapse.py`: for each share (10%, 25%, 50%, 75%), draws that many real training plots at random, three times, trains notebook 02's winner on them alone and scores it on the real held-out plots. `to_web(real_only=...)` writes `real_only` [{share, n_real, accuracy}] to `collapse.json`. 2 tests (only real plots, the right counts, are used; the site format). Notebook 04 Step 9 compares each real-only score with the mixed run's average over generations 1–10, saves `results/collapse_real_only.csv` and draws `collapse_harmful.png`; the save step is now Step 10. Checked on stand-in data (a newline in the chart labels had to be escaped twice in the generator).
**Left:** the run on the PC, then notes, the site, findings and the deck.

### 2026-12-09: E-037 finished

**Real results (Step 8, accuracy at generation 1 → 10):** 0% real 71.62 → 64.36%; 10% 75.20 → 72.26%; 25% 77.76 → 77.44%; 50% 81.82 → 81.04%; 75% 84.70 → 84.74%. Steps 3 and 4 reproduced their earlier numbers exactly (fixed seeds).
**Changed:** `scripts/make_nb_04.py`: Step 8 notes and a summary row; the closing paragraph now says a quarter real data stopped the slide and more is better. The run notebook kept its outputs (text cells replaced, code checked identical). `site/collapse/index.html`: new "How little real data is enough?" section with a chart drawn from `real_share_runs` (hidden when the data has none). `site/index.html`: a new key finding, the `collapse_real_share.png` figure, notebook 04 card, 35-slide presentation section. `site/notebooks/index.html`: notebook 04 description. `docs/FINDINGS.md`: finding 18. `presentation/build_deck.js`: new slide 27 (native line chart, five shares), verdict row 3 and next-steps card 1 updated; all formats rebuilt (35 slides; PDF 655 KB, PowerPoint 455 KB, web page 7.3 MB, slide images 5.0 → 5.2 MB). `Disaster-Recovery.md`: Step 8's numbers in the checks.
**Note:** an earlier partial run (in PyCharm with its dark theme) wrote `collapse_real_share.png` with a dark plot area; the full nbconvert run replaced it with the normal light chart.

### 2026-12-09: E-037 how little real data is enough (code)

**Why:** notebook 04 showed half real data stops the collapse but costs 5 to 6 points; the deck's last slide asks how little is enough.
**Changed:** `scripts/make_nb_04.py` and notebook 04: new Step 8 reruns `collapse_loop()` with `keep_real` 0.10, 0.25 and 0.75 (0 and 0.5 come from Steps 3 and 4), prints accuracy at generations 0, 1, 2, 5 and 10 for every share, saves `results/collapse_real_share.csv`, and draws `collapse_real_share.png` (amber for no real data, darker greens for more). The save step is now Step 9 and passes every run to `to_web(..., share_runs=...)`. `src/collapse.py`: `to_web()` writes `real_share_runs` [{share, accuracy by generation}] when given; one new test. Checked on stand-in data: runs top to bottom.
**Left:** the run on the PC, then notes, the Where loops break chart section, findings and a slide.

### 2026-12-08: B-009 portfolio rule, build guard

**Report:** the portfolio project said this build wrote `B:\Development\Python\Schirko\scott\index.html` and overwrote its edits twice, citing ADD-A-PROJECT.md, section 4.
**Checked:** `scripts/build_site.py` writes only inside `SITE_DIR` (`scott\model-loop-lab`): it clears and copies that folder, overlays results, and writes notebook and findings pages under it. No step writes `index.html` outside it, and no script in the project names the portfolio's page. On the PC, `scott\model-loop-lab\index.html` is the 2026-11-28 version (the build has not run since), while `scott\index.html` was changed on 2026-12-08. So nothing was removed: there was no such step.
**Added anyway:** `portfolio_fingerprint()` in `scripts/build_site.py`; `build()` hashes every file directly in `scott/` before and after building and stops with "STOP: the build changed portfolio files it does not own" if any differ (the old body is now `_build()`). Tests `test_build_stops_if_portfolio_files_change` and `test_no_project_code_names_the_portfolio_page`.
**Rule, recorded at the top of Disaster-Recovery.md:** never write `scott/index.html`; this project owns only `scott/model-loop-lab/` and `scott/images/screenshots/model-loop-lab.png`; card changes go to the owner as text. Commit the Schirko repo with only those two paths, never `git add scott`, which would also commit whatever state `scott/index.html` is in.

### 2026-11-30: E-026 presentation finished

**Changed:** `presentation/build_deck.js`: slide 13 ("Still to come") replaced by slides 13 to 30 (notebook 02: opener, the loop, the five settings, generation 1, twenty generations, the winner, did it fix the weaknesses; notebook 03: opener, rules, the race, what the race shows; notebook 04: opener, the copy loop, accuracy, the hidden damage, which trees vanish; the verdict; what's next) and a 4-slide appendix (data and method, honesty checks, limits, links). Line charts (generations, race, collapse accuracy) and bar charts (recall comparisons) are native PowerPoint charts; the generation-1, winning-settings, race-finals and elevation dot charts are the notebooks' own PNGs. Slides read `results/web/evolution.json`, `search_compare.json`, `collapse.json` and `baseline.json` at build time. The title slide, the "four notebooks" slide and their notes no longer say "part 1". PowerPoint's per-series dash styles are not supported by pptxgenjs, so baselines are a gray or amber line named in the legend. `presentation/make_formats.py` rebuilt every format: 34 slides; PDF 600 KB, PowerPoint 444 KB, web page 7.1 MB, slide images 5.0 MB. `site/index.html`: presentation section says 34 slides with the new sizes. `docs/PRESENTATION_PLAN.md`: marked built, with the six places the results changed the plan.

### 2026-11-28: E-011 to E-014 finished, E-021 card set to Live

**Real results, notebook 03 (15.7 minutes on the owner's PC, 738 models logged):** final best per run, seeds 1, 2, 3, 4, 42: random guessing 86.52, 84.78, 85.28, 86.32, 87.20%; evolution loop 86.94, 87.20, 87.22, 87.10, 87.26% (seed 42 stopped at 38 models, reproducing notebook 02); Optuna 87.04, 87.20, 86.56, 86.44, 87.22%. Middle-run best after 10/20/30/50 models: random 84.28/86.32/86.32/86.32, loop 84.28/85.86/86.40/87.20, Optuna 84.52/84.88/86.08/87.04. Only the loop's seed-42 run reached 87.26% (model 22).
**Real results, notebook 04 (about 2 minutes):** made-up data only 87.26% (gen 0), 71.62 (1), 68.98 (2), 68.04 (5), 64.36 (10); half real 81.82 (1) then 81.0 to 82.2 through gen 10. Diversity 0.99 to 1.00 throughout. Recall gen 0 → 10 (made-up only): Cottonwood/willow 47.8 → 8.7%, Douglas-fir 78.5 → 43.6, Aspen 51.2 → 25.6, Lodgepole 92.1 → 67.5, Spruce/fir 83.3 → 60.9, Ponderosa 92.9 → 77.3, Krummholz 80.8 → 76.8.
**Changed:** `scripts/make_nb_03.py` and `scripts/make_nb_04.py`: every "What it means" and both summaries written from the runs. The run notebooks on the PC keep their outputs: only their text cells were replaced (code cells checked identical), so no rerun was needed. `site/loop/index.html`: race notes. `site/collapse/index.html`: accuracy notes; the "What is being lost?" section rewritten, because the expected narrowing did not happen (what was lost is how features go together); elevation text no longer says its range narrows. `site/index.html`: stat cards 77.2% / 87.3% / 64.4% / 81.0%, "The race" and "Where the loop breaks" paragraphs, five new key findings, four new figures, notebook 03 and 04 cards linked, three new "How it was done" steps, headings no longer say "so far". `site/notebooks/index.html`: 03 and 04 finished and linked. `docs/FINDINGS.md`: findings 12–17, new words (seed, Optuna, made-up data, Gaussian mixture, model collapse, diversity), status all four finished. `tests/test_site_pages.py`: the overview must quote the saved race and collapse results.
**Portfolio:** new card screenshot (the finished overview). New card text and Live status given to the owner for the portfolio project; recorded in `Disaster-Recovery.md`, Section 10.

### 2026-11-28: E-036 disaster recovery

**Why:** The owner asked whether the project could be completely re-created from scratch. It could not reliably: Part 2's step list had fallen behind (notebooks 03 and 04, `src/race.py`, `src/collapse.py` and the screenshot script were missing), package versions were not pinned, and the presentation build loaded a theme helper from Claude's own workspace, outside the project.
**Added:** `Disaster-Recovery.md` (what exists and where, every project file, rebuilding a PC, republishing the site, re-creating results, what the VPS must serve, rebuilding the presentation and screenshot, the portfolio card text, and the numbers to check). `requirements-lock.txt` (all 74 packages in the working `.venv`, read from the PC) and `requirements-presentation.txt` (`python-pptx==1.0.2`). `presentation/theme.js`, the project's own step that writes the deck's colors into the PowerPoint theme; a rebuilt deck's theme is byte-for-byte the same as before. `presentation/package.json` and `package-lock.json` (pptxgenjs 4.0.1, jszip 3.10.1, playwright 1.63.0, the two fonts, plotly basic 2.35.3). `tests/test_recovery_docs.py` (6 tests: every code, notebook, test, page and deck file is listed; root files listed; Python packages pinned; the lock covers the direct packages; Node packages pinned; the deck loads nothing from outside the project).
**Changed:** `requirements.txt` pinned with `==` to the PC's versions, and `scipy` listed directly. `presentation/build_deck.js` uses `./theme.js` instead of the `PPTX_SKILL` path. `scripts/portfolio_screenshot.js` loads its packages from `presentation/node_modules`. `.gitignore` ignores `presentation/node_modules/`. Part 1 of this guide lists tool versions; Part 2 now points to `Disaster-Recovery.md`. `README.md` lists the new document.
**Standing rule:** every work item updates `Disaster-Recovery.md` in the same change when it adds, removes or changes a file, package, tool or published page.

### 2026-11-27: E-011 and E-013 code, notebooks 03 and 04 written

**Added:** `src/race.py` and `tests/test_race.py` (8 tests: a repeat costs nothing, the budget stops a run, the shared cache trains each model once, every method and seed runs, random and Optuna spend the whole budget, best-so-far never falls, curves fill to the budget, summary and site format). `src/collapse.py` and `tests/test_collapse.py` (8 tests: yes/no and measured columns, the generator's made-up plots have the right shape and 0/1 columns, different seeds give different plots, diversity is 1.0 on real data, the elevation histogram counts every plot, one log row per generation, generation 0 matches with or without real data, the site format). Suite now 76.
**Changed:** `src/evolve.py`: `evolve()` takes an optional `settings_scorer(settings)`, used by the race to count every model against a budget (notebook 02's results are unchanged).
**Added:** `scripts/make_nb_03.py` and `notebooks/03_search_race.ipynb` Steps 1–7 (setup, rules and a budget check, the race with progress lines and `results/race_log.csv`, final scores and `race_finals.png`, best-so-far curves and `race_curves.png`, models needed to match notebook 02, `search_compare.json`). `scripts/make_nb_04.py` and `notebooks/04_model_collapse.ipynb` Steps 1–8 (setup with notebook 02's winner as the classifier, what one generator makes with `collapse_generator.png`, the collapse loop and `results/collapse_log.csv`, the half-real run and `results/collapse_log_half_real.csv`, `collapse_accuracy.png`, `collapse_elevation.png`, `collapse_recall.png`, `collapse.json`).
**Design changes from the original plan:** the race budget is 50 models with five seeds each, not one run of 200 (notebook 02 showed one seed is luck, and 15 runs of 50 take about 20 minutes where 3 runs of 200 would take over an hour). The collapse loop adds a half-real-data comparison run, and uses notebook 02's winner as the classifier.
**Changed site:** The loop works: the race chart caption is written from the data (runs and budget), random guessing is drawn wider underneath the loop's line (they share their first ten models), and the generations chart drops its "Best"/"Median" end labels, which overlapped on the real run (the legend names the lines). Where loops break: the accuracy chart adds a dotted "Half real data kept" line when the data has it; the step text now says generation 0 trains on real plots and each generation makes 15,000 plots.
**Checked:** both notebooks run top to bottom on stand-in data (smaller budget and fewer trees), and the two pages render with the stand-in results.
**Left:** the real runs on the PC, then the notes (E-012, E-014).

### 2026-11-25: E-025 done (notebook 02 finished) and E-035 portfolio screenshot

**Real results (Steps 8–10):** 38 models trained, 37 distinct (two decision trees differed only in tree count). Extra trees: 19 models, median 87.0%; best random forest 84.9%; best decision tree 77.2%. 26 models beat the baseline, all forests. Winner vs plain tree: 637 vs 1,141 wrong; recall Ponderosa 78→93%, Lodgepole 80→92%, Spruce/fir 77→83%, Krummholz 77→81%, Douglas-fir 52→79%, Aspen 44→51%, Cottonwood/willow 65→48% (23 plots). Lodgepole called Spruce/fir 16→7%. Training 100% for both; gap 22.8 → 12.7 points.
**Changed:** `scripts/make_nb_02.py`: "What it means" for Steps 8–10 and a "Notebook 02 in short" table; the cover-type chart puts each label right of both dots and colors a drop amber (the Cottonwood/willow label had overlapped its line). `site/index.html`: stat cards now 77.2% / 87.3% / 0.06 pts / 51%; "Inside the winner" paragraph; findings for Steps 8–10; three new figures; notebook 02 card links to the published notebook. `site/notebooks/index.html`: 02 marked Finished and linked. `docs/FINDINGS.md`: findings 9–11 and table rows 7–11.
**Added:** `scripts/portfolio_screenshot.js` (E-035). The portfolio card's screenshot showed a scrollbar strip on its right edge. It was retaken: build the site into a folder `<root>/scott/model-loop-lab`, then `node scripts/portfolio_screenshot.js <root>` (needs `npm install playwright @fontsource-variable/newsreader @fontsource/public-sans`); it serves the folder, swaps Google Fonts for local copies, hides the scrollbar, and shoots the overview at 1440 × 810 in light mode. The result is resized to 800 × 450 and saved as `Schirko\scott\images\screenshots\model-loop-lab.png`, the one portfolio file this project owns. Claude ran it in its workspace; it does not run as part of the build.

### 2026-11-24: E-025 look inside the winner (code)

**Added:** `best_settings()` and `models_tried()` in `src/evolve.py`; `train_and_test_scores()` in `src/evaluate.py`; 4 tests (suite now 60). Notebook 02 Steps 8–10: every model tried by model type (`winning_settings.png`), plain tree vs winner recall by cover type with the Spruce/fir–Lodgepole mix-up rates (`winner_vs_baseline.png`), training vs held-out accuracy for both (`train_vs_heldout.png`), and a closing "Notebook 02 in short". Step 7's "What's next" now leads into Step 8.
**Left:** the real run on the PC, then the notes.

### 2026-11-24: E-010 done: notebook 02 full run and notes

**Real result:** 20 generations in 1.3 minutes on the owner's PC; 38 models trained (of a possible 143). Best by generation: 87.20%, 87.22%, then 87.26% from generation 3 to 20. Median: 74.3%, 81.2%, 86.7%, then about 87.0% from generation 4. New models per generation: 10, 7, 7, 3, 5, 3, 0, 1, 0, 1, 1, then 0 from generation 12. Winner: extra trees, 300 trees, depth limit 40, leaf size 1, feature share 1.0, 87.26% (+10.1 points).
**Files made by the run (on the PC):** `results/evolution_log.csv`, `results/web/evolution.json`, `results/web/images/evolution_generations.png`.
**Changed:** `scripts/make_nb_02.py` and notebook 02: Step 5 and Step 6 "What it means" written from the run; Step 5's time estimate (was "15 to 30 minutes") now states the real 1.3 minutes and explains why repeats are not retrained; Step 5's "usually 7 new models" corrected; the chart's band now has a legend entry ("Range, worst to best").
**Changed:** `site/loop/index.html` "What it means" under the generations chart written from the run. `site/index.html`: "The loop so far" paragraph, two notebook 02 key findings, the `evolution_generations.png` figure, notebook 02 card status. `docs/FINDINGS.md`: notebook 02 findings 7 and 8.
**Finding to carry forward:** the loop converged by generation 4 and then mostly regenerated settings it had already scored. Notebook 03 (the search race) is where this is tested against random guessing and Optuna on an equal budget.

### 2026-11-20: E-010 notebook 02 full run (code)

**Real result so far:** generation 1 (ten random models): only 3 beat the 77.2% baseline; the best, extra trees with 300 trees, no depth limit and leaf size 1, scored 87.2% (+10.0 points); every model limited to depth 6 scored below the baseline. Written into notebook 02, Step 4.
**Added:** notebook 02 Steps 5–7: the full run with one progress line per generation (best, median, new models, seconds), every model saved to `results/evolution_log.csv`, a generations table and the `evolution_generations.png` chart (best and median per generation, best-to-worst band, baseline line), and `results/web/evolution.json` via `to_web()` and `save_web_result()`.
**Changed:** `site/loop/index.html` shows the feature-share setting in the "Inside a generation" table and step text.
**Fixed before release:** a line break inside one print statement became a real newline in the generated notebook and broke the cell; caught by the test run and replaced with a separate `print()`.

### 2026-11-20: E-009 evolution loop; notebook 02 Steps 1–4

**Added:** `src/evolve.py` (see Part 3), `tests/test_evolve.py` (12 tests: settings stay in range, a mutation changes one setting by one step, each model type builds correctly, one log row per model per generation, the best score never falls, survivors aren't retrained, same seed gives the same run, a real run on a small dataset, the site format), `scripts/make_nb_02.py` and `notebooks/02_evolution_loop.ipynb` Steps 1–4 (setup and baseline, the five settings, how a child is made, generation 1 scored and charted as `generation_1.png`).
**Changed:** notebook 01's recall chart marks amber only for cover types more than 5 points below the overall score (Krummholz 76.8% and Spruce/fir 76.6% sit within half a point of 77.2%, and the deck already showed them green). The overview caption and deck source line match. Notebook 01's elevation note now says Krummholz overlaps *mainly* with Spruce/fir (its range touches Lodgepole pine's upper edge). The presentation plan now says at most 143 models are trained, not about 200.

**Decisions**
- Five settings, including feature share: the four in the plan plus `max_features`, which makes the trees in a forest differ and is one of the settings that matters most for random forests.
- Survivors are never retrained (scores cached by settings): saves time, and guarantees the best score never falls, so any rise in the chart is the loop's doing.
- Generation 1 is shown on its own, as a dot chart: bars on an axis that doesn't start at zero would exaggerate the gaps.

### 2026-11-20: Presentation part 1 published

**Why:** the other portfolio projects let visitors view and download their presentation; this one now does too, from part 1 on, instead of waiting for the end.
**Added:** `presentation/build_deck.js` (13 slides: title, the two loops, word list, the four notebooks, notebook 01 opener, Steps 1 to 10 across seven slides, what's next; every slide with speaker notes), `presentation/make_formats.py`, `presentation/assets/confusion.png` (from notebook 01's real run), `site/presentation/` (pptx, pdf, slides zip, web page, cover, deck.json), the overview's "The story, as a presentation" section and its styles, and a test that the overview matches the deck (suite now 44). `presentation/out/` is git-ignored.
**Design:** Cambria headings and Calibri text (both ship with Office, so the PowerPoint looks the same on any PC), the site's spruce green with amber for "memorized" and weak spots, dark slides for the title and section openers.

### 2026-11-20: Overview rebuilt; notebooks and findings published as web pages

**Why:** the first overview was a placeholder built before any results: short, didn't walk through the notebooks, and showed sample numbers (86.7%, 46.0%) next to the real 77.2%. Rebuilt on the Life Expectancy Predictor and Meat Price Explorer pages.
**Changed:** `site/index.html` rewritten (see Part 3, "The overview page"); `site/assets/site.css` gained the matching styles (stat cards, panels, finding cards, numbered steps and notebook cards, docs pages); `site/notebooks/index.html` links notebook 01.
**Added:** `scripts/build_site.py` now copies chart images, publishes run notebooks (`publish_notebooks()`) and `docs/FINDINGS.md` (`publish_docs()`); `docs/FINDINGS.md`; notebook 01 now draws and saves five charts (`cover_types`, `baseline_scores`, `cover_type_recall`, `elevation_by_type`, `confusion`), including a new elevation-by-cover-type chart in Step 9; `save_web_chart()` in `src/web_results.py`; `markdown` in `requirements.txt`; 7 tests (suite now 41).
**Next run:** notebook 01 must be rerun to save its charts, then the build publishes everything.

### 2026-11-20: Presentation plan

**Added:** `docs/PRESENTATION_PLAN.md`, the slide-by-slide plan for the Milestone 8 deck: 30 slides plus a 4-slide appendix, walking through every notebook and its steps. Each slide has a section label (notebook and step), a one-sentence headline, a visual, up to three callouts, a source line and full speaker notes. Modeled on the Meat Price Explorer deck (`meat-prices/docs/PRESENTATION_PLAN.md`, `scott/meat-prices/presentation/`) and the Life Expectancy Predictor's plain-English findings and word list. Notebook 01's slides use its real numbers; later slides are marked with placeholders to fill from their notebooks.
**Added:** E-030, every notebook saves the charts the deck needs as PNG files.

### 2026-11-19: Projects folder moved to `B:\Development\Python`

**Changed:** the projects folder moved from `B:\_Dev\Python` to `B:\Development\Python`. Updated every path: `.env.example` and `.env` (`SITE_DIR=B:\Development\Python\Schirko\scott\model-loop-lab`), this guide, Site-Milestones.md, and the example path in `tests/test_build_site.py`. The code itself uses no fixed paths, so nothing else needed changing.
**Added:** Milestone 8, a presentation in HTML, PowerPoint and PNG, built after all other milestones (E-026 to E-029).

**PyCharm:** the moved project's `.venv` may still point at the old folder. If `.venv\Scripts\python` fails, rebuild it: delete `.venv`, create a new one in PyCharm, then reinstall with `.venv\Scripts\python -m pip install -r requirements.txt`.

### 2026-11-16: M1 complete (E-024)

**Result:** notebook 01 run on the real data. Baseline 77.2% (default decision tree; 100% on training plots, 33 levels, 2,341 leaves). Guessing the most common type: 48.8%. Weakest cover types: Aspen 44%, Douglas-fir 52%, Cottonwood/willow 65%. Biggest confusions: Spruce/fir and Lodgepole pine with each other, Aspen called Lodgepole pine, Douglas-fir and Cottonwood/willow called Ponderosa pine.
**Changed:** notebook 01's "What it means" notes rewritten from these real numbers.
**Fixed:** B-006, commands now call `.venv\Scripts\python` (plain `python` ran the Life Expectancy environment). B-007, file updates undone by PyCharm were rewritten. Notebooks are now run with `nbconvert` from the terminal, which saves every output into the file.

### 2026-11-16: Run notebooks from the terminal

**Added:** `nbconvert` to `requirements.txt`, so a notebook can be run top to bottom from the terminal with its outputs saved. Added after two PyCharm runs of notebook 01 stopped after Step 4 without recording an error.

### 2026-11-16: Portfolio ownership rule

**Rule:** this project never writes `scott/index.html` or `scott/styles.css`. It owns only `scott/model-loop-lab/` and `scott/images/screenshots/model-loop-lab.png`. Card changes go to the owner as text.
**Checked:** `scripts/build_site.py` had no step writing `index.html` or `styles.css` (it writes only inside `SITE_DIR`), so nothing was removed.
**Added:** test `test_build_never_touches_portfolio_files` (suite now 34).

### 2026-11-16: First real run of notebook 01; B-005 fixed

**Result:** first run on the real Covertype data: baseline 77.18% on held-out plots, 100% on training plots (33 levels, 2,341 leaves); guessing the most common type scores 48.8%.
**Fixed:** B-005, Step 8 used pandas `.style`, which needs the `jinja2` package. The table now formats recall and precision as text, so no extra package is needed.

### 2026-11-16: E-023 baseline saved for the site

**Added:** `src/web_results.py` (`save_web_result()`), `tests/test_web_results.py` (4 tests), `site/data/baseline.json` (sample stand-in), notebook 01 Step 10, a baseline shape test in `tests/test_site_pages.py` (suite now 33).
**Changed:** `site/assets/charts.js` gained `MLL.baseline()`, which loads `baseline.json` and, when it holds real data, replaces the copy inside `evolution.json`. The overview's figures now show one sample tag naming only the figures still on sample data.

**Decisions**
- The baseline gets its own file instead of living inside `evolution.json`: it is produced by notebook 01, long before notebook 02 writes the evolution results, so the site can show it as soon as it exists.
- `save_web_result()` refuses unknown names and forces `"sample": false`, so a typo can't create a file the site ignores and a notebook can never publish sample data by mistake.

### 2026-11-16: E-007 baseline steps in notebook 01

**Added:** notebook 01 Steps 7 to 9: the baseline (default decision tree) scored on held-out and training plots, a per-cover-type table, and a confusion chart (matplotlib). `src/evaluate.py` gained `fit_predict()` and `cover_type_report()`; `tests/test_evaluate.py` gained 2 tests (suite now 28).

**Decisions**
- Show the training score next to the held-out score: the gap shows overfitting, which is what the evolution loop can fix.
- Report recall and precision per cover type: overall accuracy is dominated by the two common types, and the rare types are where the loop has the most room to improve.
- `cover_type_report()` lives in `src/` because notebooks 02 and 03 will compare evolved models against the baseline the same way.

### 2026-11-16: Notebook 01 started (E-022); work reorganized around four notebooks

**Added:** `notebooks/01_data_and_baseline.ipynb`, steps 1 to 6 (setup, full dataset, stratified sample, split, guessing versus a decision tree, repeatability). `scripts/make_nb_01.py` regenerates it.
**Changed:** the project is organized around four notebooks (01 data and baseline, 02 evolution loop, 03 search race, 04 model collapse). Enhancements are the tasks that build each notebook and the site, grouped by notebook in Enhancements-and-Bugs.md. The site's Notebooks page lists the four notebooks.
**Tested:** every cell run top to bottom here on stand-in data (this workspace can't download Covertype); real outputs appear when it is run in PyCharm.

### 2026-11-15: E-008 shared scoring (`src/evaluate.py`)

**Added:** `src/__init__.py`, `src/evaluate.py`, `tests/test_evaluate.py` (10 tests; suite now 26).
**Changed:** `pytest.ini` now puts the project root on the path (`pythonpath = . scripts`) so tests import `src.evaluate`.
**Removed:** `src/.gitkeep` (the folder now has real files).

**Decisions**
- Stratified 20,000-plot sample: Cottonwood/willow is under 0.5% of plots, and a plain random sample could leave it with almost none.
- `evaluate()` trains a clone of the model: scoring the same settings twice gives the same answer, and nothing carries over between runs. The evolution loop depends on this.
- Accuracy as the score: easy to explain on the site ("correct on 86 of every 100 plots"). Per-class results can be added later if the rare cover types turn out to matter.

### 2026-11-15: First publish (sample data)

- Built into `Schirko\scott\model-loop-lab` and pushed with the Schirko repo; Coolify redeployed. Live at https://schirko.com/scott/model-loop-lab/.
- The portfolio session added the card (Data Science Projects, status "In progress") and the screenshot `scott/images/screenshots/model-loop-lab.png`. Neither file belongs to this project; changes to them go through the portfolio session.

### 2026-11-15: M0 project setup and front end

**Added**
- Site pages: `site/index.html`, `site/loop/index.html`, `site/collapse/index.html`, `site/notebooks/index.html`
- `site/assets/site.css`: spruce-green palette for Colorado forest data, Newsreader and Public Sans, light and dark mode, phone layout
- `site/assets/charts.js`: data loading, sample-data notices, theme-aware Plotly layouts, exact-size drawing
- Sample data: `site/data/evolution.json`, `search_compare.json`, `collapse.json` (made up, flagged `"sample": true`)
- `scripts/build_site.py` and tests in `tests/test_build_site.py` and `tests/test_site_pages.py` (16 tests)
- `.gitignore`, `.env.example`, `pytest.ini`, `requirements.txt`, empty `notebooks/`, `src/`, `results/web/`, `data/` folders
- The three project documents

**Decisions**
- Static HTML site under schirko.com/scott instead of a Streamlit app: no extra server, matches Meat Price Explorer, follows the portfolio's "Adding a project" guide.
- Plotly basic bundle 2.35.3 from cdnjs: the full bundle is several times larger and only line and bar charts are needed.
- Charts read JSON files instead of having numbers written into the pages, so notebooks can update the site without anyone editing HTML.

**Committed:** first push to `schirko/model-loop-lab` on the `master` branch. PyCharm's `.idea` folder was untracked (`git rm -r --cached .idea`) and is ignored from then on.

**Fixed during the render check:** B-001 to B-004 (see docs/Enhancements-and-Bugs.md).
