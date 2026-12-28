# Technical Design: Model Loop Lab

- **Last updated:** 2026-12-27
- **Matches code at:** 4d31c79, plus the coding-baseline changes of 2026-12-27 (formatting and the fixes listed in the Development Guide, same date)
- **Template version:** 4

How the code is built, for a developer or a Claude session about to change it. What the project is for is in [`Project-Brief.md`](Project-Brief.md); every step and decision is in [`Beginning-End-Development-Guide.md`](Beginning-End-Development-Guide.md); the plain-language story is in [`Learning-Guide.md`](Learning-Guide.md).

## 1. Overview

Model Loop Lab runs two experiments on the public Forest Covertype data:
- **An evolution loop** that searches for better tree models on its own. It is raced against Optuna and random guessing.
- **A model-collapse loop**, in which each generation of models learns only from data the last one made up.

The work is four Jupyter notebooks, which call a small Python package (`src/`). Each notebook saves its results as JSON files and PNG charts in `results/web/`. A build script (`scripts/build_site.py`) turns `site/`, those results, the run notebooks and the findings into static pages. The build writes into the owner's portfolio folder (`Schirko\scott\model-loop-lab\`), and the portfolio's own deployment serves them at https://schirko.com/scott/model-loop-lab/. A Node script builds the presentation from the same results.

Everything runs on the owner's PC. There is no server code, database, sign-in or visitor data.

## 2. Architecture

```mermaid
flowchart LR
    data[(Covertype data<br/>scikit-learn download, cached in data/)] --> nb[Notebooks 01-04<br/>notebooks/]
    src[src/ package<br/>evaluate, evolve, race, collapse, web_results] --> nb
    nb --> res[(results/web/<br/>JSON + PNG charts)]
    nb --> csv[(results/*.csv<br/>full logs)]
    res --> build[scripts/build_site.py]
    site[site/ pages, styles, scripts] --> build
    nb --> build
    docs[docs/FINDINGS.md<br/>docs/Site-Milestones.md] --> build
    build --> out[(Schirko/scott/model-loop-lab/<br/>published by the portfolio repo)]
    res --> deck[presentation/build_deck.js<br/>+ make_formats.py]
    deck --> out
```

How to read it: data and code feed the notebooks; the notebooks write results; the build and the deck read only those saved results. So no number on the site or in the deck is typed by hand, and a rerun of a notebook updates everything downstream after one build.

| Part | What it does | Where it lives in the code | Runs on |
|---|---|---|---|
| Fair test | Loads and samples the data (20,000 plots, stratified, seed 42), splits 15,000 / 5,000, scores any model on the same held-out plots | `src/evaluate.py` | PC |
| Evolution loop | Random first generation; keep the best 3 of 10; 7 children each change one setting; scores cached by settings | `src/evolve.py` | PC |
| Race | Runs random guessing, the loop and Optuna on the same 50-model budget and five seeds, with a shared score cache | `src/race.py` | PC |
| Collapse loop | Gaussian-mixture generator per cover type; generation n trains only on generation n-1's made-up plots; real-share and real-only runs | `src/collapse.py` | PC |
| Results writer | Saves the four JSON files the site reads (`"sample": false` always) and the notebook charts | `src/web_results.py` | PC |
| Notebook generators | Write each notebook, notes included, from code | `scripts/make_nb_01.py` to `make_nb_04.py` | PC |
| Site build | Copies `site/`, overlays results, publishes run notebooks and the findings, fills the milestone line, guards the portfolio's files, checks every page | `scripts/build_site.py` | PC |
| Pages | Four static pages and chart scripts (Plotly served from `site/assets/`) | `site/` | Visitor's browser |
| Presentation | 35 slides from the saved results, in four formats | `presentation/build_deck.js`, `presentation/make_formats.py`, `presentation/theme.js` | PC (Node, LibreOffice, Poppler) |
| Coding baseline checks | Ruff, gitleaks and the notebook check on each commit; tests on each push | `.pre-commit-config.yaml`, `baseline/` | PC |

## 3. Data model

No database. Everything is files; none holds personal data.

| Table or file | Key fields | Size | Holds personal data? | Where it lives | Backed up by |
|---|---|---|---|---|---|
| Covertype data (scikit-learn cache) | 54 map features, `Cover_Type` (7 classes) | 581,012 plots, about 11 MB download | No | `data/` (git-ignored) | Downloaded again (Disaster-Recovery, Section 6) |
| `results/web/baseline.json` | score, train_score, plots, tree size, seed | under 1 KB | No | `results/web/` (committed) | Git |
| `results/web/evolution.json` | baseline, population, keep, models_trained, generations[] | about 15 KB | No | `results/web/` | Git |
| `results/web/search_compare.json` | trials, seeds, per-method best-so-far curves and runs | about 3 KB | No | `results/web/` | Git |
| `results/web/collapse.json` | generations[], real_share_runs, real_only | about 9 KB | No | `results/web/` | Git |
| `results/web/images/*.png` | One chart per notebook step | 20 charts, 30 to 125 KB each | No | `results/web/images/` | Git |
| `results/*.csv` | Full logs: every model, every generation | up to 62 KB | No | `results/` | Git |
| `.env` | `SITE_DIR` (a folder path, not a secret) | one line | No | Project folder (git-ignored; template `.env.example`) | Fallback-Guide section 4 |

The JSON shapes are checked by `tests/test_site_pages.py` (`*_data_shape`) and by the `to_web` tests in each module's test file.

## 4. Interfaces

No routes, APIs or sign-in: the published site is static. The interfaces are the commands below and the files they read and write.

| Interface | Kind | Sign-in needed | Purpose |
|---|---|---|---|
| `notebooks/0N_*.ipynb` (run in PyCharm, or `python -m nbconvert --execute --inplace`) | Notebook | No | Run one experiment and save its results |
| `python scripts/make_nb_0N.py` | Command | No | Rewrite a notebook (notes included) from code; outputs are cleared, so run the notebook after |
| `python scripts/build_site.py` | Command | No | Build the site into `SITE_DIR`, the Schirko folder |
| `node presentation/build_deck.js`, `python presentation/make_formats.py` | Command | No | Build the deck and its four published formats |
| `python -m pytest -q` | Command | No | The test suite |
| `python baseline/rerun_notebooks.py` | Command | No | Monthly: re-run every notebook into a temporary folder and report failures |
| Published pages (`/scott/model-loop-lab/…`) | Static pages | No | Read by visitors; fetch only the site's own `data/*.json` |
| Covertype download (`sklearn.datasets.fetch_covtype`) | Outside service | No | The data, first run only |
| Google Fonts | Outside service | No | Typefaces on the pages (E-019 would host them locally) |

## 5. Business rules

The calculations and choices the experiments depend on. Each names the test that proves it.

| ID | Rule | Where in code | Test that proves it |
|---|---|---|---|
| BR-1 | Every experiment uses the same 20,000-plot sample, stratified by cover type so each type keeps its share | `src/evaluate.py:stratified_sample` | `test_sample_has_requested_size_and_keeps_class_shares`, `test_sample_is_repeatable_with_same_seed` |
| BR-2 | The split is 15,000 training and 5,000 held-out plots, with no plot in both | `src/evaluate.py:make_split` | `test_split_sizes_and_no_overlap` |
| BR-3 | Every model is scored by accuracy on the same held-out plots, from a fresh copy of the model (nothing carries over between scores) | `src/evaluate.py:evaluate` | `test_evaluate_does_not_change_the_model_passed_in`, `test_evaluate_is_repeatable` |
| BR-4 | One seed (42) drives every random step, so a rerun gives the same numbers | `src/evaluate.py:SEED`, passed to every module | `test_sample_is_repeatable_with_same_seed`, `test_same_seed_gives_the_same_run`, `test_generator_samples_differ_by_seed` |
| BR-5 | The loop keeps the best 3 of 10 each generation; each child changes exactly one setting by one small step, within the search space | `src/evolve.py:evolve`, `mutate` | `test_mutation_changes_exactly_one_setting_by_a_small_step`, `test_random_settings_stay_in_the_search_space`, `test_keep_must_be_smaller_than_population` |
| BR-6 | Survivors are never retrained (scores cached by settings), so the best score never falls | `src/evolve.py:evolve` | `test_survivors_are_not_retrained`, `test_best_score_never_goes_down` |
| BR-7 | In the race, every method gets the same budget of new models (repeats are free and not counted) and the same five seeds; a shared cache scores each model once | `src/race.py:Tracker`, `race` | `test_tracker_counts_only_new_settings`, `test_tracker_stops_at_budget`, `test_shared_cache_scores_each_model_once`, `test_random_and_optuna_spend_the_whole_budget` |
| BR-8 | In the collapse loop, generation 0 trains on real plots; generation n trains only on plots made up by generation n-1's generator; with a real share, that share of real plots is mixed in | `src/collapse.py:Generator`, `collapse_loop` | `test_loop_logs_every_generation`, `test_generation_zero_is_the_same_with_or_without_real_data` |
| BR-9 | The real-only comparison uses exactly the real plots of each share and nothing made up | `src/collapse.py:real_only_scores` | `test_real_only_scores_uses_only_real_plots` |
| BR-10 | Diversity is measured against the real data, which scores 1 | `src/collapse.py:diversity` | `test_diversity_is_one_on_real_data` |
| BR-11 | Only real results are published: the writer accepts only the four file names the site reads and always marks them `"sample": false` | `src/web_results.py:save_web_result` | `test_payload_cannot_mark_itself_as_sample`, `test_rejects_names_the_site_does_not_read` |
| BR-12 | The build writes only into a folder named `model-loop-lab` and stops if any portfolio file in `scott/` changes | `scripts/build_site.py:check_target`, `build` | `test_check_target_refuses_wrong_folder`, `test_build_stops_if_portfolio_files_change`, `test_build_never_touches_portfolio_files` |
| BR-13 | A notebook without saved outputs is never published (its page would be empty) | `scripts/build_site.py:publish_notebooks` | `test_publish_notebooks_skips_unrun_notebooks` |
| BR-14 | The milestone line and plan page come from `docs/Site-Milestones.md` at each build, without internal detail | `scripts/build_site.py:read_milestones`, `milestone_line` | `test_read_milestones_drops_internal_detail`, `test_build_fills_the_milestone_line_and_table` |
| BR-15 | Numbers the overview quotes match the saved results | `site/index.html` | `test_overview_quotes_the_saved_baseline`, `test_overview_quotes_the_saved_race_and_collapse`, and `tests/test_overview_numbers.py` (seven tests: every typed number worked out again from `results/`). The majority-class guess and the plain tree's per-type scores aren't saved by notebook 01 yet, so they wait on E-068 |

## 6. Key design decisions

The full list, with options and when to revisit, is the Development Guide's [Decisions](Beginning-End-Development-Guide.md#decisions) table.

| Decision | Why, in one line | Decisions table row | Learning Guide (if any) |
|---|---|---|---|
| Static site, not a Streamlit app | No server, free, matches the portfolio | 2026-11-15 | [§4](Learning-Guide.md#4-why-the-main-decisions-were-made) |
| Charts read JSON, never typed numbers | Notebooks update the site without HTML edits | 2026-11-15 | §3, "From building it" |
| Stratified 20,000-plot sample, seed 42 | Rare type kept; runs in minutes; repeatable | 2026-11-15 | §4 |
| Fresh model clone for every score | Same settings always get the same score | 2026-11-15 | — |
| Race on a 50-model budget with five seeds | One run is mostly luck | 2026-11-27 | §4 |
| Build guard on the portfolio's files | Makes the ownership rule enforceable | 2026-12-08 | Rule 1 |
| Plotly served from the site; no inline scripts | No outside scripts; works under a strict CSP | 2026-12-24 | Rule 12 |

## 7. Quality

- **Tests:** 100 pytest tests in `tests/` (`.venv\Scripts\python -m pytest -q`), covering the four modules, the build, the pages, the result files and the recovery document. 100 passed on 2026-12-27 in Claude's workspace, in a fresh clone with the locked packages (Python 3.13); the owner's PC runs Python 3.14.7. None needs local-only data: the tests make small synthetic datasets.
- **Coding baseline** (standard 3.20, adopted 2026-12-27):
  1. Hooks: `.pre-commit-config.yaml` and `baseline/`. The owner installs them once (Training Guide, section 3a).
  2. gitleaks on every commit. The owner installs the program once.
  3. Ruff: `pyproject.toml`. `ruff check` and `ruff format` report nothing for the whole project after the adoption changes.
  4. Pinned: `requirements.txt`, `requirements-lock.txt`, `requirements-dev.txt`, `presentation/package*.json`. Monthly `pip-audit`.
  5. Business rules: all 15 have tests above. BR-15 covers every overview number the saved results hold; notebook 01's per-type scores follow with E-068.
  6. Settings: `SITE_DIR` lives in `.env`. The method's constants (sample size, seed, search space) stay in code beside their explanation, as the baseline allows.
  7. Notebooks: all four run top to bottom. Notebook 04 must be re-run once with nbconvert (its execution counts skip numbers after a PyCharm run). None is listed as unable to re-run.
  8. Seeds: one constant (BR-4). `baseline.json` and `search_compare.json` record their seeds; `evolution.json` and `collapse.json` don't yet (E-068).
  9. Tests on every push: the pre-push hook.
  10. Numbers on pages: BR-15.
- **Performance and limits:**
  - Measured on the owner's PC: notebook 01 takes a few minutes, notebook 02 about 2 minutes, notebook 03 about 16 minutes, notebook 04 about 6 minutes or more (Training Guide, section 2).
  - The build takes seconds.
  - The published site is about 1 MB of Plotly plus small pages; the offline presentation page is 7.3 MB, as a download.
- **Security:** see [`Security.md`](Security.md) (checklist version 3).
- **Local models used:** none. The project trains its own scikit-learn models; no language model reads or writes anything.

## 8. Known gaps and code review log

### Known gaps

- `evolution.json` and `collapse.json` don't record the seed they were made with (E-068).
- Notebook 01 doesn't save the majority-class guess or the plain tree's per-type scores, so those overview numbers aren't pinned yet (E-068).
- Published notebook pages carry nbconvert's inline scripts (E-061).
- Fonts come from Google Fonts (E-019).
- Packages are a month behind (E-060).

### Code reviews

None yet. The first review by Local-LLM-Lab (IntelliDec Desk's Code-Review-Agreement.md) will be saved in `docs/code-reviews/` and logged here.

| Date | Reviewer | Scope | Worth doing | Already fine | Wrong | Tasks created | Review |
|---|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — | — |
