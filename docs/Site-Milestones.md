## Current Status
- **Status:** Done
- **Updated:** 2026-12-27
- **Summary:** All required milestones are done and the site is live with real results (portfolio card: Live · ongoing enhancements); optional extras continue: E-038 is finished, the overview shows a milestone line, the security checklist (version 3) is recorded, the project documents follow the IntelliDec standard (version 14, with a Technical Design and the coding baseline), and the M7 live demo is planned but not needed.
- **Docs standard:** 14
- **Instructions:** 17
- **Security checklist:** 3

| # | Milestone | Status | Target date | Done date |
|---|---|---|---|---|
| M0 | Project setup and front end [items E-001 to E-006] | Done | - | 2026-11-15 |
| M1 | Notebook 01: data and baseline [baseline 77.2%; items E-007, E-008, E-022 to E-024] | Done | - | 2026-11-16 |
| M2 | Notebook 02: the evolution loop [best 87.3%, +10.1 points; items E-009, E-010, E-025] | Done | - | 2026-11-25 |
| M3 | Notebook 03: racing Optuna and random guessing [loop most reliable; nothing beat 87.26%; items E-011, E-012, E-021] | Done | - | 2026-11-28 |
| M4 | Notebook 04: model collapse [87.26% to 64.36%; half real holds 81.04%; a quarter real stops the slide; items E-013, E-014, E-037] | Done | - | 2026-11-28 |
| M5 | Notebooks published as site pages [done early, by the build; item E-015] | Done | - | 2026-11-20 |
| M6 | Publish and add the portfolio card [live with real results, card Live; items E-016, E-017, E-020, E-021] | Done | - | 2026-11-28 |
| M7 | Live "run more generations" demo on the VPS [optional; item E-018] | Planned | - | - |
| M8 | Presentation [35 slides (31 plus appendix), every format; items E-026 to E-030] | Done | - | 2026-11-30 |

# Model Loop Lab: Site Milestones

**Project:** Model Loop Lab, a portfolio project on whether AI can build better AI.
**Lives at:** `B:\Development\Python\model-loop-lab` (PyCharm) and https://github.com/schirko/Model-Loop-Lab
**Published at:** https://schirko.com/scott/model-loop-lab/ (through the Schirko repo)
**Maintained by:** Claude, updated whenever a milestone starts, changes or finishes.
**Recovery:** [`Disaster-Recovery.md`](Disaster-Recovery.md) re-creates every part of the project from scratch.
**Format:** the shared status format (2026-12-10). Each milestone's old status note and its enhancement items are in brackets after its name; the change history that used to end this file is in `Beginning-End-Development-Guide.md`. Why the project exists and its scope: [`Project-Brief.md`](Project-Brief.md).

## The goal

Build an AI-improving-AI loop, measure how much it improves, and show where that kind of loop breaks, then explain every step in plain language on a static project site linked from the portfolio.

Two experiments:

1. **The loop works.** An evolutionary search builds, scores, keeps and changes forest-cover models for 20 generations, then races Optuna and random guessing.
2. **Where loops break.** Model collapse: each generation learns only from the previous generation's synthetic data, and accuracy on real data falls.

Data: Forest Covertype (Roosevelt National Forest, Colorado), loaded with scikit-learn's `fetch_covtype`, sampled to 20,000 rows.

## Notebooks

The four notebooks are the heart of the project. Each milestone from M1 to M4 delivers one notebook; the enhancements that build each one are listed in `docs/Enhancements-and-Bugs.md`.

- 01 `01_data_and_baseline.ipynb`: M1
- 02 `02_evolution_loop.ipynb`: M2
- 03 `03_search_race.ipynb`: M3
- 04 `04_model_collapse.ipynb`: M4

## Milestone details

### M0. Project setup and front end

**Why:** Gives every later milestone a visible place to land. Employers see the shape of the project from day one, and each notebook only has to write a small results file to fill in its chart.

**Delivered:**
- Four pages in `site/`: overview, The loop works, Where loops break, Notebooks
- Portfolio rules met on every page: back bar, favicons, noindex tag, absolute `/scott/` paths
- Charts in Plotly drawn from `site/data/*.json`, marked "Sample data" until real results arrive
- `scripts/build_site.py` publishes `site/` to the portfolio folder and checks every page
- pytest suite (16 tests) for the build script, page rules and data files
- The three project documents (this file, `docs/Enhancements-and-Bugs.md`, `Beginning-End-Development-Guide.md`)

**Done when:** pages build into `Schirko\scott\model-loop-lab`, tests pass, and the first commit is pushed.

### M1. Notebook 01: data and baseline

**Why:** Every later number is judged against the baseline. A fixed sample and a fixed test set make results comparable across all experiments.

**Plan:**
- `src/evaluate.py`: shared loading, sample, split and scoring, with pytest tests (E-008) - done
- Notebook 01 walkthrough of the data, sample, split and scoring (E-022) - done
- Baseline steps: default decision tree, per-cover-type results (E-007) - done
- Baseline saved to the site (E-023) - done
- Notebook run on real data and notes written (E-024) - done

**Done when:** notebook 01 runs top to bottom in PyCharm and the site shows the real baseline.

### M2. Notebook 02: the evolution loop

**Why:** This is the core claim: a program improves models without a person choosing settings.

**Plan:**
- `src/evolve.py`: population of 10, keep top 3, mutate, 20 generations, fixed seed (E-009, done)
- `02_evolution_loop.ipynb` runs it and logs every model tried (E-010, done: best 87.26% in generation 3, 38 models, 1.3 minutes)
- Write `results/web/evolution.json` with `"sample": false` so the site switches to real data (E-010, done)
- Charts inside the winning model (E-025, done: forests won, rare types lag, training gap halved); notebook 02's slides go into the deck under M8 (E-026)

**Done when:** the generations chart and table on the site show real results.

### M3. Notebook 03: racing Optuna and random guessing

**Why:** Improvement only matters if it beats simpler options. This is also where the "What it means" notes get written from real numbers.

**Plan:**
- `03_search_race.ipynb` gives all three methods the same budget of 50 models, five runs (seeds) each, so luck shows up as spread instead of deciding the result
- Write `results/web/search_compare.json`
- Replace the "Written from the real run" placeholders on The loop works page

### M4. Notebook 04: model collapse

**Why:** Shows the limit of the idea, which is what separates this project from hype.

**Plan:**
- `src/collapse.py`: Gaussian mixture generator, 10 generations, classifier scored on real held-out data
- `04_model_collapse.ipynb` runs the collapse loop
- Write `results/web/collapse.json` and the "What it means" notes on Where loops break

### M5. Notebooks published as site pages

**Why:** Lets employers read the full reasoning, code then result then explanation.

**Plan:** export each notebook to HTML into `site/notebooks/`, add the back bar and noindex tag, keep file sizes small, link from the Notebooks page.

### M6. Publish and add the portfolio card

**Why:** The project is only useful to employers once it is live and linked.

**Plan:** build, commit the Schirko repo, redeploy in Coolify, take the 16:9 screenshot, send the card details to the portfolio session.

### M7. Live demo on the VPS (optional)

**Why:** A visitor clicks "run 5 more generations" and watches the loop improve live. Memorable, but not needed for the project to be complete.

### M8. Presentation

**Why:** A deck tells the whole story, notebook by notebook and step by step, in about 20 minutes, for an interview, a meeting or an email.

**How it grew:** Part 1 (13 slides: the opening and every step of notebook 01) was published first; each notebook's slides were added from its real results as it finished, and all formats rebuilt. Only real numbers ever go on a slide. Finished: 35 slides.

**The full slide-by-slide plan is in [`docs/PRESENTATION_PLAN.md`](PRESENTATION_PLAN.md):** 30 slides plus a 4-slide appendix, a 12-minute core version, and for every slide its section label, headline, visual, callouts, source line and speaker notes. It is modeled on the Meat Price Explorer deck and the Life Expectancy Predictor's plain-English findings. Notebook 01's slides already carry its real numbers; notebooks 02 to 04's slides fill in as those notebooks are finished.

**Files**, in `scott/model-loop-lab/presentation/`, matching `scott/meat-prices/presentation/`:
- `model-loop-lab-story.html`: one self-contained web page that works offline
- `model-loop-lab-story.pptx`: editable PowerPoint with speaker notes
- `model-loop-lab-story.pdf`: for reading or printing
- `model-loop-lab-story-slides.zip`: every slide as a PNG
- `cover.png`: the cover slide, used as the thumbnail

A "The story, as a presentation" section on the project's overview page shows the cover thumbnail and slide count, a "View the presentation" button, and download links for PDF, PowerPoint, HTML and slide images, each with its size.

**Done when:** the full deck (about 30 slides plus appendix) is published in every format, no plan placeholders remain, and every number matches its notebook step.
