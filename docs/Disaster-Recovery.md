# Model Loop Lab: Disaster Recovery

How to get every part of Model Loop Lab back after a loss: the code, the results, the website, the presentation and the portfolio card. It is written so someone who has never seen the project can follow it.

**Kept current by Claude.** Every work item that adds, removes or changes a file, a package, a tool or a published page updates this document in the same change. `tests/test_recovery_docs.py` fails if a project file is not listed in Section 3, or if a package in `requirements.txt` is not pinned, so the document cannot quietly fall behind.

**Last reviewed:** 2026-12-18: moved into `docs/` with the other project documents; the PC rebuild moved to `Fallback-Guide.md`; Emergency plan and Restore tests added (IntelliDec Project Documents Standard, version 9).

**Portfolio rule (ADD-A-PROJECT.md, section 4): never write `scott/index.html`.** This project owns only `scott/model-loop-lab/` and `scott/images/screenshots/model-loop-lab.png` in the Schirko repo. The portfolio project owns `scott/index.html` and `scott/styles.css` (and the shared `backbar.css` and favicons). Card changes go to the owner as text for the portfolio project. `scripts/build_site.py` writes only inside `SITE_DIR`, stops with an error if any file directly in `scott/` changed during a build, and tests check both. When committing the Schirko repo, add only this project's two paths, never `git add scott`.

**Outside this document, by the owner's decision:** the OVHcloud VPS, Coolify, Neon and GitHub accounts themselves. This document assumes they exist and work; it covers what Model Loop Lab puts into them and needs from them.

---

## 1. What exists, and where

| Part | Lives in | Backed up by | Can it be regenerated? |
|---|---|---|---|
| Source code, notebooks, docs, site source, presentation source | `B:\Development\Python\model-loop-lab` and GitHub `schirko/Model-Loop-Lab` (branch `master`) | Git (GitHub) and the owner's local backups | Yes: it is the source |
| Results (`results/*.csv`, `results/web/*.json`, `results/web/images/*.png`) | Same repo, committed | Git and local backups | Yes, by rerunning notebooks 01 to 04 (Section 6) |
| Run notebooks (with outputs) | `notebooks/*.ipynb`, committed | Git and local backups | Yes, by rerunning them |
| Published presentation (`site/presentation/*`) | Same repo, committed | Git and local backups | Yes, Section 8 |
| `.venv` (Python environment) | Project folder, **not** committed | Not needed | Yes, `Fallback-Guide.md` |
| `.env` (one line: `SITE_DIR`) | Project folder, **not** committed | Not needed | Yes, copy `.env.example` |
| `data/` (Covertype download, about 11 MB) | Project folder, **not** committed | Not needed | Yes, downloads itself on first run |
| `presentation/node_modules/`, `presentation/out/` | Project folder, **not** committed | Not needed | Yes, `npm install` and `node presentation/build_deck.js` |
| Published website | `B:\Development\Python\Schirko\scott\model-loop-lab\` in the Schirko (portfolio) repo, served at https://schirko.com/scott/model-loop-lab/ | Schirko repo (Git) | Yes, Section 5 |
| Portfolio card screenshot | `B:\Development\Python\Schirko\scott\images\screenshots\model-loop-lab.png` | Schirko repo | Yes, Section 9 |
| Portfolio card text | `scott/index.html` in the Schirko repo (**owned by the portfolio project, never edited from here**) | Schirko repo | Section 10 records the text |

There are no secrets, passwords, API keys, databases or paid services in this project.

---

## 2. Which recovery do I need?

| What was lost | Do |
|---|---|
| The PC, or the project folder | [`Fallback-Guide.md`](Fallback-Guide.md), then Section 5 if the site also needs republishing |
| Only `.venv` (or it stopped working, for example after the folder moved) | `Fallback-Guide.md`, sections 3 and 7 |
| The published site, or the Schirko folder for this project | Section 5 |
| The VPS or the whole schirko.com site | Restore the portfolio as the portfolio project describes, then Section 5. Section 7 lists what this project needs from that server |
| Results, or wanting to prove them from scratch | Section 6 |
| The presentation files | Section 8 |
| The portfolio card or its screenshot | Sections 9 and 10 |
| The live site is down, defaced or hit by bot traffic | Section 12 |

---

## 3. Every file in the project

`tests/test_recovery_docs.py` checks that every file in `src/`, `scripts/`, `tests/`, `notebooks/`, `presentation/` (its own files) and `site/` (pages, styles, scripts) is named here.

### Root
| File | Purpose |
|---|---|
| `README.md` | Short introduction, how to run it, and links to the project documents in `docs/` |
| `requirements.txt` | Python packages, pinned |
| `requirements-lock.txt` | Every package in the working `.venv`, pinned, for an exact rebuild |
| `requirements-presentation.txt` | Extra package for the presentation formats (`python-pptx`) |
| `pytest.ini` | Test settings: `testpaths = tests`, `pythonpath = . scripts` |
| `.env.example` | Template for `.env` (`SITE_DIR`) |
| `.gitignore` | Keeps `.venv`, `.env`, `data/`, `.idea/`, `presentation/out/`, `presentation/node_modules/` out of Git |
| `pyproject.toml` | Coding baseline settings: the Ruff rule set (with this project's reasoned exceptions) and the notebooks the monthly re-run may skip (none) |
| `requirements-dev.txt` | Development tools, pinned: Ruff, pre-commit, pip-audit and the notebook tools the checks use; not needed to run the notebooks |
| `.pre-commit-config.yaml` | The checks git runs by itself: Ruff, gitleaks and the notebook check on each commit, the tests on each push (install: Fallback-Guide section 3) |

### `baseline/` (coding baseline scripts, copied from IntelliDec Desk's `coding-baseline\` folder)
| File | Purpose |
|---|---|
| `baseline/run_tests.py` | The pre-push test check |
| `baseline/check_notebooks_ran.py` | The pre-commit notebook check: each changed notebook ran top to bottom without errors |
| `baseline/rerun_notebooks.py` | The monthly re-run of every notebook into a temporary folder |

### `src/` (shared Python code)
| File | Purpose |
|---|---|
| `src/__init__.py` | Makes `src` importable |
| `src/evaluate.py` | Loads Covertype, 20,000-plot stratified sample, 15,000/5,000 split, scoring, per-cover-type report |
| `src/web_results.py` | `save_web_result()` and `save_web_chart()`: how notebooks hand results and charts to the site |
| `src/evolve.py` | The evolution loop (notebook 02) |
| `src/race.py` | The search race (notebook 03) |
| `src/collapse.py` | The model-collapse loop (notebook 04) |

### `scripts/`
| File | Purpose |
|---|---|
| `scripts/build_site.py` | Publishes `site/` plus results, notebooks and findings into `SITE_DIR` |
| `scripts/make_nb_01.py` | Regenerates notebook 01 (cells, text and notes) from code |
| `scripts/make_nb_02.py` | Regenerates notebook 02 |
| `scripts/make_nb_03.py` | Regenerates notebook 03 |
| `scripts/make_nb_04.py` | Regenerates notebook 04 |
| `scripts/portfolio_screenshot.js` | Takes the portfolio card screenshot (Section 9) |

### `notebooks/`
| File | Purpose |
|---|---|
| `notebooks/01_data_and_baseline.ipynb` | Data, sample, split, baseline decision tree (M1) |
| `notebooks/02_evolution_loop.ipynb` | The evolution loop (M2) |
| `notebooks/03_search_race.ipynb` | Loop vs Optuna vs random guessing (M3) |
| `notebooks/04_model_collapse.ipynb` | Model collapse (M4) |

### `tests/`
| File | Purpose |
|---|---|
| `tests/test_build_site.py` | Build script: target folder rules, never touching portfolio files, notebook and findings publishing |
| `tests/test_site_pages.py` | Portfolio rules on every page, data file shapes, overview numbers, presentation sizes |
| `tests/test_overview_numbers.py` | Every number typed on the overview, worked out again from the saved results (BR-15, E-069) |
| `tests/test_evaluate.py` | Data loading, sampling, splitting and scoring |
| `tests/test_web_results.py` | Saving results and charts for the site |
| `tests/test_evolve.py` | The evolution loop |
| `tests/test_race.py` | The search race |
| `tests/test_collapse.py` | The collapse loop |
| `tests/test_recovery_docs.py` | Keeps this document complete |

### `site/` (website source)
| File | Purpose |
|---|---|
| `site/index.html` | Overview page |
| `site/loop/index.html` | The loop works |
| `site/collapse/index.html` | Where loops break |
| `site/notebooks/index.html` | Notebook list (the portfolio card's Notebooks button points here) |
| `site/milestones/index.html` | The plan: every milestone with its status and done date; the build fills the table from `docs/Site-Milestones.md` |
| `site/assets/site.css` | Page styles (never styles the portfolio's `.sx-` classes) |
| `site/assets/charts.js` | Shared chart helpers (`MLL.*`) |
| `site/assets/loop.js`, `site/assets/collapse.js` | The charts and table of The loop works and Where loops break (moved out of the pages 2026-12-24) |
| `site/assets/figures.js` | Hides an overview chart's figure if its image is missing |
| `site/assets/plotly-basic-2.35.3.min.js` | Plotly 2.35.3 (basic bundle, MIT licence), copied from the pinned npm package `plotly.js-basic-dist-min`; served with the site instead of from cdnjs since 2026-12-24 |
| `site/data/*.json` | Sample chart data, replaced at build time by `results/web/*.json` |
| `site/presentation/*` | Published deck: `.pptx`, `.pdf`, `.html`, slides `.zip`, `cover.png`, `deck.json` |

### `presentation/` (deck source)
| File | Purpose |
|---|---|
| `presentation/build_deck.js` | Builds the PowerPoint deck with speaker notes |
| `presentation/theme.js` | Writes the deck's colors into the PowerPoint theme |
| `presentation/make_formats.py` | Makes the PDF, slide PNGs, zip, web page, cover and `deck.json` from the PowerPoint |
| `presentation/package.json`, `presentation/package-lock.json` | Node packages, pinned (deck and screenshot) |
| `presentation/assets/` | Images the deck uses |

### `docs/`
| File | Purpose |
|---|---|
| `docs/Beginning-End-Development-Guide.md` | The main record: how the pieces fit, tech stack, decisions, every step and the change log |
| `docs/Disaster-Recovery.md` | This document |
| `docs/Project-Brief.md` | Purpose, audience, goals, scope and constraints |
| `docs/Learning-Guide.md` | What was built and why, in plain language; rules for working on the project |
| `docs/credits.csv` | Every outside asset and its licence: the Covertype data, Plotly and the two fonts |
| `docs/Technical-Design.md` | How the code is built: architecture, data files, commands, business rules with their tests, quality, code review log |
| `docs/Security.md` | Threat model, protections, secrets (none), privacy, checklist before each push |
| `docs/Fallback-Guide.md` | Rebuilding the code and local setup on a new PC (moved here from Section 4) |
| `docs/Training-Guide.md` | Running the project day to day, and upkeep |
| `docs/Site-Plan.md` | Site map, page plan, brand guide, phone behaviour |
| `docs/Users-Manual.md` | How visitors use the site |
| `docs/Pre-Launch-Checklist.md` | The checks before going live and before each big release |
| `docs/FINDINGS.md` | Every finding; published as `docs/FINDINGS.html` |
| `docs/PRESENTATION_PLAN.md` | Slide-by-slide plan for the deck |
| `docs/Site-Milestones.md` | Milestones and their status (shared status format: Current Status block and one table) |
| `docs/Enhancements-and-Bugs.md` | Work list: Open and Closed tables of enhancements and bugs (shared status format) |

### `results/` (committed outputs of the notebooks)
`results/evolution_log.csv`, `results/race_log.csv`, `results/collapse_log.csv`, `results/collapse_log_half_real.csv`, `results/collapse_real_share.csv`, `results/collapse_real_only.csv`, `results/web/{baseline,evolution,search_compare,collapse}.json`, `results/web/images/*.png`.

---

## 4. Rebuild the project on a new or restored PC

**Moved to [`Fallback-Guide.md`](Fallback-Guide.md) on 2026-12-18**, so the steps are kept in one place: tools and versions, cloning (`git clone https://github.com/schirko/Model-Loop-Lab.git model-loop-lab`, keeping the lower-case folder name), the `.venv` from `requirements-lock.txt`, `.env` from `.env.example`, the tests, PyCharm, and what to do after renaming or moving the folder.

The results are committed, so after the Fallback Guide the site can be published straight away (Section 5) without rerunning anything.

---

## 5. Republish the website

The website is static files: HTML, CSS, JavaScript, JSON data and PNG images. There is no server code, database, environment variable or port of its own.

1. Restore or clone the Schirko repo to `B:\Development\Python\Schirko` (the portfolio project's own recovery covers this).
2. Build into it and check the result:
   ```powershell
   cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
   .venv\Scripts\python scripts\build_site.py
   ```
   The build copies `site/`, overlays `results/web/*.json` and images, publishes the run notebooks and `docs/FINDINGS.md` as web pages, and checks every page for the portfolio's back bar, favicons and noindex tag. It should list `baseline.json`, `collapse.json`, `evolution.json` and `search_compare.json` under "Real results used".
3. Preview locally (optional): serve the Schirko folder so `/scott/...` paths resolve, then open http://localhost:8000/scott/model-loop-lab/.
   ```powershell
   cd B:\Development\Python\Schirko
   B:\Development\Python\model-loop-lab\.venv\Scripts\python -m http.server 8000 --bind 127.0.0.1
   ```
4. Commit and push the Schirko repo. Only this project's two paths, never `scott/index.html` or `styles.css`:
   ```powershell
   cd B:\Development\Python\Schirko
   git add scott/model-loop-lab scott/images/screenshots/model-loop-lab.png; git commit -m "Republish Model Loop Lab"; git push
   ```
   The portfolio's deployment (Coolify on the VPS) picks up the push.
5. Check https://schirko.com/scott/model-loop-lab/ (Section 11).

---

## 6. Re-create the results from scratch (optional)

Only needed to prove the results or if `results/` is lost. Run the notebooks **in order**: each reads files the one before saved.

```powershell
cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
.venv\Scripts\python -m nbconvert --to notebook --execute --inplace notebooks\01_data_and_baseline.ipynb; .venv\Scripts\python -m nbconvert --to notebook --execute --inplace notebooks\02_evolution_loop.ipynb
```
```powershell
cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
.venv\Scripts\python -m nbconvert --to notebook --execute --inplace notebooks\03_search_race.ipynb; .venv\Scripts\python -m nbconvert --to notebook --execute --inplace notebooks\04_model_collapse.ipynb
```

| Notebook | Reads | Writes | Time on the owner's PC |
|---|---|---|---|
| 01 | Covertype (downloads about 11 MB into `data/` the first time) | `results/web/baseline.json`, 5 charts | a few minutes |
| 02 | `baseline.json` | `results/evolution_log.csv`, `evolution.json`, 5 charts | about 2 minutes |
| 03 | `baseline.json`, `evolution.json` | `results/race_log.csv`, `search_compare.json`, 2 charts | about 16 minutes |
| 04 | `baseline.json`, `evolution_log.csv` | `results/collapse_log*.csv`, `results/collapse_real_share.csv`, `results/collapse_real_only.csv`, `collapse.json`, 6 charts | about 6 minutes |

Every random step uses seed 42 (and seeds 1 to 4 in the race), so the same package versions give the same numbers. Compare with Section 11. A different scikit-learn version can shift numbers slightly; that is why the packages are pinned.

**If the data download fails.** scikit-learn downloads Covertype from its own mirror. The original is in the UCI Machine Learning Repository ("Covertype", id 31, CC BY 4.0). `load_covertype()` expects scikit-learn's cached copy in `data/`; if the mirror is gone, download from UCI and load it with pandas into the same 54 feature columns and `cover_type` target (581,012 rows).

**Notebook text.** Each notebook can be regenerated, with all its notes, from `scripts/make_nb_0N.py` (`.venv\Scripts\python scripts\make_nb_02.py`); this replaces its outputs, so run it again afterwards.

---

## 7. What the VPS must provide for this project

The server itself (the VPS, Coolify, the firewall, server backups and the GitHub account) is shared by every site and recovered once: `B:\Development\Python\IntelliDec-Desk\docs\Shared-Infrastructure-Recovery.md`. This section covers only what this project needs from it.

The VPS, Coolify and the portfolio site's deployment belong to the portfolio project. For this project to work there, the deployed schirko.com must:

- serve the Schirko repo's `scott/` folder as static files at `https://schirko.com/scott/`, including `scott/model-loop-lab/` and all its subfolders, with `index.html` served for folder URLs (`/scott/model-loop-lab/loop/`);
- serve `.json`, `.png`, `.css`, `.js`, `.html`, `.pdf`, `.pptx` and `.zip` with their normal content types (the presentation downloads use the last four);
- serve the portfolio's shared files these pages link to: `/scott/backbar.css` and the favicons in `/scott/`;
- allow the pages to load fonts from Google Fonts (a Content-Security-Policy must allow `fonts.googleapis.com` and `fonts.gstatic.com`). Every script is served from the site itself, with no inline scripts on the project's own pages; the published notebook pages still have nbconvert's inline scripts (E-061).

Nothing else: no environment variables, database, background jobs, server code or extra ports. The optional live demo (M7, E-018) would add a small server process; it is not built, and this section will describe its setup if it ever is.

---

## 8. Rebuild the presentation

Only needed if `site/presentation/` is lost or slides change. Needs Node, LibreOffice and Poppler (`Fallback-Guide.md`, section 1).

```powershell
cd B:\Development\Python\model-loop-lab\presentation
npm ci
node build_deck.js
```
```powershell
cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
.venv\Scripts\python -m pip install -r requirements-presentation.txt; .venv\Scripts\python presentation\make_formats.py
```

`npm ci` installs the exact Node packages in `presentation/package-lock.json` (pptxgenjs 4.0.1 and jszip 3.10.1 for the deck; `image-size` is held at 2.4.0 by an "overrides" entry in `package.json`, for a security fix, see `docs/Security.md`). `build_deck.js` writes `presentation/out/model-loop-lab-story.pptx` (35 slides); it reads `results/web/*.json` and the notebooks' chart PNGs in `results/web/images/` for slides 16 to 28, so the results must be present (they are committed). `theme.js` writes the deck's colors into it. `make_formats.py` turns that one file into every published format in `site/presentation/` and records slide count and sizes in `deck.json`, which a test checks against the overview page. Fonts are Cambria and Calibri, which come with Windows and Office.

---

## 9. Re-create the portfolio card screenshot

```powershell
cd B:\Development\Python\model-loop-lab\presentation
npm ci; npx playwright install chromium
```
Build the site into a folder that ends in `scott\model-loop-lab` (the normal build does this), then:
```powershell
cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
node scripts\portfolio_screenshot.js B:\Development\Python\Schirko; .venv\Scripts\python -c "from PIL import Image; Image.open('overview_full.png').convert('RGB').resize((800, 450), Image.LANCZOS).save(r'B:\Development\Python\Schirko\scott\images\screenshots\model-loop-lab.png', optimize=True)"; Remove-Item overview_full.png
```
The script serves the built site locally, uses local copies of the two fonts, hides the scrollbar, and photographs the overview at 1440 × 810 in light mode. The card image is 800 × 450 PNG.

---

## 10. The portfolio card (owned by the portfolio project)

The card lives in `scott/index.html`, which this project never edits. To re-create it, give the portfolio project this text:

| Field | Value |
|---|---|
| Project name | Model Loop Lab |
| Section | Data Science Projects |
| Status | Live · ongoing enhancements |
| Location text | schirko.com/scott/model-loop-lab |
| Project URL | `model-loop-lab/` |
| Code URL | https://github.com/schirko/Model-Loop-Lab |
| Notebooks URL | `model-loop-lab/notebooks/` (the notebook index; added to the card 2026-12-20) |
| Milestone line | Shown on the overview, under the byline, filled by the build from `docs/Site-Milestones.md` ("8 of 9 milestones done · Next: …"), linking to `model-loop-lab/milestones/` |
| Screenshot | `model-loop-lab.png` (in `scott/images/screenshots/`) |
| Description | Can AI build better AI? A program builds models on Colorado forest data, keeps the best and improves them, lifting accuracy from 77% to 87%, and proves the most reliable way to search in a fair race against Optuna and random guessing. A second loop trains each generation only on data the last one made up: accuracy slides to 64%, the rarest trees vanish first, and keeping real data stops it. |
| Tools | Python, scikit-learn, Optuna, Experiment design |

---

## 11. Check that the recovery worked

**Tests:** `.venv\Scripts\python -m pytest -q` passes.

**Pages:** each of these opens, shows the dark "Portfolio" back bar, and has no "Sample data" tag:
`/scott/model-loop-lab/`, `/loop/`, `/collapse/`, `/notebooks/`, `/milestones/` (its table filled, and the overview's "Plan" line showing the count), the four `notebooks/0N_*.html` pages, `docs/FINDINGS.html`, and `presentation/model-loop-lab-story.html`.

**Numbers** (if the notebooks were rerun, they should match exactly):

| Where | Number |
|---|---|
| Notebook 01 | Baseline decision tree 77.18% on held-out plots; 100% on training plots; 33 levels, 2,341 leaves; 1,141 wrong |
| Notebook 02 | Best 87.26% (extra trees, 300 trees, depth limit 40, leaf size 1, feature share 1.0) from generation 3; 38 models trained |
| Notebook 03 | Final best per seed (1, 2, 3, 4, 42): random guessing 86.52, 84.78, 85.28, 86.32, 87.20%; evolution loop 86.94, 87.20, 87.22, 87.10, 87.26% (seed 42 stopped at 38 models); Optuna 87.04, 87.20, 86.56, 86.44, 87.22% |
| Notebook 04 | Accuracy generation 0 → 10: 87.26% → 64.36% (made-up data only), 81.04% (half real data kept); Step 8 generation 10 with 10% / 25% / 75% real: 72.26% / 77.44% / 84.74%; Step 9 real plots alone (average of three draws) at 10% / 25% / 50% / 75%: 74.36% / 78.59% / 83.03% / 85.43% |

---

## 12. Emergency plan

The server, Coolify, the domain and the portfolio's shared files belong to the portfolio project. This project's part in an emergency is to check its own pages and republish them from Git. Every step below is safe to repeat.

**The site is down** (https://schirko.com/scott/model-loop-lab/ doesn't load):
1. Open https://schirko.com/scott/. If the portfolio is down too, it is the server, DNS or certificate, not this project: follow the portfolio project's own recovery.
2. If only this project's pages fail (404 or broken), check that `scott/model-loop-lab/` is in the Schirko repo on GitHub, then check Coolify's deployment log for the last push.
3. Republish from Git (Section 5) and check the pages (Section 11).
4. If the browser warns about the certificate, it is the portfolio's HTTPS setup (Coolify renews it); tell the owner.

**The site is defaced or hacked** (pages show content that isn't in Git):
1. The owner takes the deployment offline in Coolify (or the portfolio project does).
2. Compare the live pages with the Schirko repo. A change on the server that isn't in Git means the server was reached; a change in Git means the repo or a commit was.
3. Rebuild from this project's repo (`scripts/build_site.py`) into a clean Schirko checkout, commit only this project's two paths, and redeploy.
4. Rotate whatever was exposed. This project has no secrets of its own (`docs/Security.md`, section 3); the GitHub, Coolify and VPS sign-ins are the owner's.
5. Log what happened and what was done in the Development Guide.

**Spam or bot traffic spikes:** the pages are static and noindex, with no forms or server code, so bots can only read them. Rate limits or blocking belong to the server (the portfolio project). The site's only outside calls are cdnjs and Google Fonts, from visitors' own browsers.

**Who to contact:**

| What | Who |
|---|---|
| Server, Coolify, schirko.com deployment, HTTPS certificate | The owner, through the portfolio project (VPS host: OVHcloud) |
| Domain and DNS for schirko.com | The owner (registrar not recorded in this project) |
| The code and repo | GitHub (`schirko/Model-Loop-Lab`); the owner's local backups |
| The data | UCI Machine Learning Repository (Covertype), scikit-learn's dataset mirror |
| Fonts | Google Fonts (no contact needed: wait, or host locally, E-019). Plotly is served from the site itself since 2026-12-24 |

## 13. Restore tests

Aim for one test a quarter: clone the repo into a temporary folder, follow `Fallback-Guide.md`, run the tests, and build into a temporary folder that ends in `scott\model-loop-lab`; or, when a real loss happens, record that recovery here.

| Date | What was restored | Result |
|---|---|---|
| 2026-11-19 | The whole project folder moved from `B:\_Dev\Python` to `B:\Development\Python`; every path updated and `.venv` rebuilt where it still pointed at the old folder (recorded in the Development Guide, 2026-11-19) | The project carried on from the new folder. Not a planned test, and before this document existed; no test result was recorded |
| 2026-12-24 | Part 1 of a rebuild: a fresh clone of `schirko/Model-Loop-Lab` (27 commits) in Claude's workspace, a new virtual environment from `requirements-lock.txt` (Python 3.13, not 3.14.7) | The full test suite: 98 passed |
| — | Part 2: a full rebuild on the owner's PC from a fresh clone (data downloaded again, notebooks run, numbers compared with Section 11) | Not yet done: open item E-050 (Owner) |

---

## Change history

| Date | Change |
|---|---|
| 2026-12-30 | `docs/credits.csv` added (Section 3): the outside data, script and fonts with their licences. |
| 2026-12-27 | Coding baseline adopted: `pyproject.toml`, `requirements-dev.txt`, `.pre-commit-config.yaml` and `baseline/` added (Section 3); `docs/Technical-Design.md` added; rebuilding the PC now also installs the development tools and hooks (`Fallback-Guide.md`, section 3). |
| 2026-12-24 | Plotly served from `site/assets/` (Section 3, Section 7, Section 12 contacts); new chart scripts `loop.js`, `collapse.js`, `figures.js`; Section 7 links to the shared server document; preview command binds to 127.0.0.1 (Section 5); restore test part 1 (Section 13). |
| 2026-12-22 | `presentation/package.json` gains an override (`image-size` 2.4.0) for two security alerts; `package-lock.json` refreshed. |
| 2026-12-19 | Every page's back bar links the milestones page (source pages and the build's `BACKBAR`). |
| 2026-12-19 | E-038's numbers added to Section 11 (Step 9 real-only scores). |
| 2026-12-19 | New page `site/milestones/index.html` (Section 3); the build fills it and the overview's milestone line from `docs/Site-Milestones.md`; card fields for the Notebooks button and the milestone line (Section 10); the page added to Section 11's checks. |
| 2026-12-18 | Moved from the project root into `docs/` (`git mv`, history kept) with the Development Guide; the PC rebuild (Section 4) moved to `docs/Fallback-Guide.md`; Section 3 lists the new project documents; new Sections 12 (Emergency plan) and 13 (Restore tests); the owner is referred to by role. The recovery test now reads `docs/Disaster-Recovery.md` and checks that every standard document is in `docs/` and nowhere else. |
| 2026-12-10 | GitHub repo renamed `schirko/Model-Loop-Lab`: clone command keeps the local folder name `model-loop-lab`; card's Code URL updated. |
| 2026-12-10 | `Site-Milestones.md` and `Enhancements-and-Bugs.md` moved into `docs/` (shared status format). |
| 2026-12-09 | Notebook 04 also writes `results/collapse_real_only.csv` and a sixth chart (E-038). |
| 2026-12-09 | Notebook 04 now also writes `results/collapse_real_share.csv` and a fifth chart (E-037). |
| 2026-12-08 | Portfolio rule added at the top (B-009); card handoff rewritten in the fields ADD-A-PROJECT.md asks for. |
| 2026-11-30 | Presentation section: the deck now reads `results/web/` when built (E-026). |
| 2026-11-28 | Card text and status updated to Live (E-021); notebooks 03 and 04 finished. |
| 2026-11-28 | Created (E-036). Packages pinned (`requirements.txt`, `requirements-lock.txt`, `requirements-presentation.txt`, `presentation/package.json`); the deck's theme step moved into the project (`presentation/theme.js`) so the presentation no longer depends on files outside it; recovery check test added. |
