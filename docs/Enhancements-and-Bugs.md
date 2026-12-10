# Model Loop Lab: Enhancements and Bugs

The working list for this project, maintained by Claude.

**How the work is organized.** The four notebooks are the heart of the project. Each one takes many enhancements to finish. An enhancement is any single task, large or small: importing data, writing a function, adding a chart, changing a color. Some enhancements belong to a notebook. Others belong to the site or the project as a whole.

**Picking the next item:** the highest-priority open bug first, then the highest-priority open enhancement, favoring the notebook currently in progress.

**Priority:** P1 needed now · P2 needed to finish its notebook or milestone · P3 nice to have
**Testing rule:** any Python written for an enhancement gets pytest tests in `tests/`, and `python -m pytest` must pass before it is marked Done.
**Recovery rule:** any item that adds, removes or changes a file, package, tool or published page updates `Disaster-Recovery.md` in the same change; `tests/test_recovery_docs.py` enforces the file list and pinned packages.
**Format:** the shared status format (2026-12-10): an Open and a Closed table with the same four columns. Type comes from the number's prefix (E = Enhancement, B = Bug). Details that had their own columns (milestone, notebook, status, dates, how a bug was fixed) are in brackets at the end of each description. Closed items have no priority, so it shows as a dash. The change history that used to end this file is in `Beginning-End-Development-Guide.md`.

## Open

| # | Type | Description | Priority |
|---|---|---|---|
| E-038 | Enhancement | Harmful or just useless? Notebook 04 Step 9 trains the winner on only the real plots each share keeps (10%, 25%, 50%, 75%; three random draws each) and compares with the mixed runs; `real_only_scores()` and `real_only` in `collapse.json`, 2 tests; `results/collapse_real_only.csv`, `collapse_harmful.png`. **Left:** the run on the PC, then the notes, site, findings and deck [Notebook 04; status: In progress] | P2 |
| E-018 | Enhancement | Live "run more generations" demo on the VPS [Milestone M7; Site and project; status: Open] | P3 |
| E-019 | Enhancement | Host the Plotly script and fonts locally instead of from cdnjs and Google Fonts [Site and project; status: Open] | P3 |
| E-034 | Enhancement | Optional loop variant: when a generation trains no new models, change two settings instead of one (or add fresh random models) so the loop keeps exploring; compare with the plain loop in notebook 03 [Notebook 02; status: Open] | P3 |

## Closed

| # | Type | Description | Priority |
|---|---|---|---|
| B-001 | Bug | Chart x-axis titles drew over the bottom edge of the chart box [found 2026-11-15; fixed 2026-11-15; Removed padding from `.mll-chart` so Plotly's own margins fit the box] | - |
| B-002 | Bug | Charts ran off the right edge on phone screens [found 2026-11-15; fixed 2026-11-15; `MLL.draw()` passes the box's exact width and height to Plotly] | - |
| B-003 | Bug | End-of-line labels were cut off on phones [found 2026-11-15; fixed 2026-11-15; Labels are hidden below 520 px wide; the legend names the lines instead] | - |
| B-004 | Bug | Two end labels overlapped on the search-race chart [found 2026-11-15; fixed 2026-11-15; Removed those labels; the legend carries the three names] | - |
| B-005 | Bug | Notebook 01 Step 8 stopped with "The '.style' accessor requires jinja2" [found 2026-11-16; fixed 2026-11-16; Formatted the recall and precision columns as text instead of using pandas `.style`, so no extra package is needed] | - |
| B-006 | Bug | Commands typed as `python` ran the Life Expectancy project's environment, not this one: packages went to the wrong place and `jupyter` could not find a kernel [found 2026-11-16; fixed 2026-11-16; Every command now calls `.venv\Scripts\python` directly; the guide says so] | - |
| B-007 | Bug | Some of Claude's file updates were undone on the PC (PyCharm saved its older open copies over them) [found 2026-11-16; fixed 2026-11-16; Files rewritten and sizes checked; when PyCharm reports a file changed on disk, choose Load File System Changes] | - |
| B-008 | Bug | E-010's files on the PC (notebook 02, its generator, the loop page and two docs) were back at their E-009 versions a minute after being written, so the run used the old notebook (Steps 1–4 only) and that was committed [found 2026-11-20; fixed 2026-11-20; Files rewritten and their sizes checked on the PC. Same pattern as B-007: something restored the older copies (an editor saving open files, or a git restore). Claude now checks the PC's sizes after every write] | - |
| B-009 | Bug | Portfolio project reported that this project's build overwrote `scott/index.html` twice [found 2026-12-08; fixed 2026-12-08; Checked: `scripts/build_site.py` has no step that writes `scott/index.html` (it writes only inside `SITE_DIR`), and its copy in the portfolio folder was last built on 2026-11-28, while `scott/index.html` changed on 2026-12-08, so this build was not the cause this time. Added a guard anyway: the build fingerprints every file directly in `scott/` and stops with an error if any changed; two new tests (the guard fires; no script names the portfolio page). Rule restated at the top of Disaster-Recovery.md] | - |
| E-001 | Enhancement | Site pages: overview, The loop works, Where loops break, Notebooks [Site; done 2026-11-15] | - |
| E-002 | Enhancement | Portfolio rules on every page: back bar, favicons, noindex, absolute `/scott/` paths [Site; done 2026-11-15] | - |
| E-003 | Enhancement | Plotly charts drawn from `site/data/*.json`, with a "Sample data" notice that turns off when real results arrive [Site; done 2026-11-15] | - |
| E-004 | Enhancement | `scripts/build_site.py` publishes to `SITE_DIR` and overlays `results/web/*.json`, with pytest tests [Site; done 2026-11-15] | - |
| E-005 | Enhancement | Light and dark mode, and phone-width layout [Site; done 2026-11-15] | - |
| E-006 | Enhancement | First commit and push of the project repo (`master` branch, `.idea` untracked) [Project; done 2026-11-15] | - |
| E-007 | Enhancement | Notebook 01 Steps 7 to 9: baseline score with training-score comparison, per-cover-type table, confusion chart; `fit_predict()` and `cover_type_report()` added to `src/evaluate.py` with 2 tests [Notebook 01; done 2026-11-16] | - |
| E-008 | Enhancement | `src/evaluate.py`: shared loading, 20,000-plot stratified sample, train/test split, accuracy scoring; 10 pytest tests [Notebook 01; done 2026-11-15] | - |
| E-009 | Enhancement | `src/evolve.py`: five settings (model type, trees, depth, leaf size, feature share; 5,670 combinations), mutation by one small step, population 10, keep 3, survivors never retrained, `to_web()` for the site; 12 pytest tests. Notebook 02 Steps 1–4: setup, the settings, how a child is made, generation 1 scored with a dot chart [Notebook 02; done 2026-11-20] | - |
| E-010 | Enhancement | Notebook 02 Steps 5–7: full 20-generation run (1.3 minutes, 38 models), `results/evolution_log.csv`, generations table and chart, `results/web/evolution.json`; notes written from the real run (best 87.26%, +10.1 points, flat from generation 3); loop page, overview and FINDINGS updated [Notebook 02; done 2026-11-24] | - |
| E-011 | Enhancement | `src/race.py` (50-model budget, five seeds, shared score cache), 8 tests; notebook 03 Steps 1–7 with two charts and `search_compare.json` [Notebook 03; done 2026-11-28] | - |
| E-012 | Enhancement | Notebook 03 notes from the real run (Steps 3–6 and summary); race notes on The loop works; overview, Notebooks page, FINDINGS 12–14; a test that the overview quotes the saved race and collapse results [Notebook 03; done 2026-11-28] | - |
| E-013 | Enhancement | `src/collapse.py` (Gaussian mixture generator, made-up-only and half-real runs), 8 tests; notebook 04 Steps 1–8 with four charts and `collapse.json` [Notebook 04; done 2026-11-28] | - |
| E-014 | Enhancement | Notebook 04 notes from the real run (Steps 2–7 and summary); Where loops break notes rewritten: the data did not narrow, what was lost is how features go together; overview, Notebooks page, FINDINGS 15–17 [Notebook 04; done 2026-11-28] | - |
| E-015 | Enhancement | Build publishes every run notebook as a web page in `notebooks/`, with the back bar (`publish_notebooks()`), and skips notebooks not yet run [Site; done 2026-11-20] | - |
| E-016 | Enhancement | Portfolio screenshot `model-loop-lab.png` (made by the portfolio session) [Site; done 2026-11-15] | - |
| E-017 | Enhancement | Portfolio card added, status "In progress" (made by the portfolio session) [Site; done 2026-11-15] | - |
| E-020 | Enhancement | Sample-data version published to schirko.com/scott/model-loop-lab [Site; done 2026-11-15] | - |
| E-021 | Enhancement | Portfolio card text and status changed to Live (text in Disaster-Recovery.md, Section 10, passed to the portfolio project by Scott); card screenshot retaken with the finished overview [Site; done 2026-11-28] | - |
| E-022 | Enhancement | Notebook 01 started: setup, full dataset, sample, split, guessing versus a tree, repeatability check [Notebook 01; done 2026-11-16] | - |
| E-023 | Enhancement | Notebook 01 Step 10 saves `results/web/baseline.json`; overview and The loop works read it; sample tag on the overview names only figures still on sample data; `src/web_results.py` with 4 tests [Notebook 01; done 2026-11-16] | - |
| E-024 | Enhancement | Notebook 01 run on the real data; "What it means" notes written from the actual numbers (baseline 77.2%, weakest Aspen 44%) [Notebook 01; done 2026-11-16] | - |
| E-025 | Enhancement | Notebook 02 Steps 8–10 and "Notebook 02 in short": every model by type (`winning_settings.png`), winner vs plain tree by cover type (`winner_vs_baseline.png`), training vs held-out gap (`train_vs_heldout.png`); `best_settings()`, `models_tried()`, `train_and_test_scores()` with 4 tests; overview, Notebooks page and FINDINGS updated (findings 9–11) [Notebook 02; done 2026-11-25] | - |
| E-026 | Enhancement | Presentation finished: slides 13–30 (notebooks 02 to 04, the verdict, what's next) and a 4-slide appendix, 34 slides with speaker notes; native charts read `results/web/*.json`, dot charts use the notebooks' PNGs; PDF, PowerPoint, web page and slide images rebuilt; overview updated [Presentation; done 2026-11-30] | - |
| E-027 | Enhancement | Presentation part 1 (13 slides: opening and every step of notebook 01) built as native PowerPoint with speaker notes (`presentation/build_deck.js`) [Presentation; done 2026-11-20] | - |
| E-028 | Enhancement | PDF, slide PNGs (zipped), one-file offline web page with speaker notes, and cover, all made from the one PowerPoint (`presentation/make_formats.py`), published in `site/presentation/` [Presentation; done 2026-11-20] | - |
| E-029 | Enhancement | "The story, as a presentation" section on the overview: cover thumbnail with slide count, View button, four downloads with sizes; a test checks they match the deck [Site; done 2026-11-20] | - |
| E-030 | Enhancement | Every notebook saves its charts as PNG files for the site and the deck (notebooks 01 to 04: 16 charts) [Site; done 2026-11-30] | - |
| E-031 | Enhancement | Overview page rebuilt on the Life Expectancy / meat-prices pattern: label line, four stat cards, hero chart, plain English, key-findings cards, five charts with captions, word list, numbered "How it was done", numbered notebook cards, More; no sample numbers on the overview [Site; done 2026-11-20] | - |
| E-032 | Enhancement | `docs/FINDINGS.md` (Life Expectancy pattern: start here, word list, short version, one section per finding) published as `docs/FINDINGS.html` [Site; done 2026-11-20] | - |
| E-033 | Enhancement | Notebook 01 draws and saves five charts (cover types, baseline scores, recall by cover type, elevation by cover type, confusion); `save_web_chart()` with 2 tests; build copies them to the site [Notebook 01; done 2026-11-20] | - |
| E-035 | Enhancement | Portfolio card screenshot retaken from the current overview: 800 × 450, real fonts, no scrollbar strip on the right (`scripts/portfolio_screenshot.js`) [Site; done 2026-11-25] | - |
| E-036 | Enhancement | Disaster recovery: `Disaster-Recovery.md`, pinned packages (`requirements.txt`, `requirements-lock.txt`, `requirements-presentation.txt`, `presentation/package.json`), the deck's theme step moved into the project (`presentation/theme.js`), 6 recovery tests [Project; done 2026-11-28] | - |
| E-037 | Enhancement | How little real data is enough: notebook 04 Step 8 (10%, 25%, 75% real runs beside 0% and 50%), `collapse_real_share.png`, `results/collapse_real_share.csv`, `real_share_runs` in `collapse.json` with 1 test; notes; chart section on Where loops break; overview finding and figure; FINDINGS 18; one slide (35 in all) [Notebook 04; done 2026-12-09] | - |
