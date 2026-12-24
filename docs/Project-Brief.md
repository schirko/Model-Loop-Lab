# Model Loop Lab: Project Brief

*Written after the fact (2026-12-18): records the project as it is, not as it was planned. The project started on 2026-11-15 and has been live since then; this brief was added when the project adopted the IntelliDec Project Documents Standard, version 9. Where something was never written down, it says "Not recorded".*

**Where things are:** the main record is [`Beginning-End-Development-Guide.md`](Beginning-End-Development-Guide.md); milestones are in [`Site-Milestones.md`](Site-Milestones.md); the task list is [`Enhancements-and-Bugs.md`](Enhancements-and-Bugs.md).

---

## 1. Purpose

New AI systems are more and more often built with help from older ones. Model Loop Lab tests that idea on a small, honest scale, asking two questions:

- Can a program design, test and improve its own models, getting better each round?
- What happens when models learn only from data that other models made up?

It answers both with real experiments on public forest data and explains every step in plain language. The result is a portfolio piece that shows careful experiment design, not just a high score.

## 2. Audience

| Who | What they need | How they find it |
|---|---|---|
| **Employers and hiring managers** (the main audience) | Evidence that the owner can plan an experiment, test it fairly, report honestly (including where an idea fails), and explain it to non-specialists | The project card on the owner's portfolio page (schirko.com/scott, section "Data Science Projects"), the GitHub link on a résumé, or a link sent directly |
| **Interviewers in a meeting** | A 12- or 20-minute story with the numbers to back it | The presentation (PowerPoint, PDF, offline web page), linked from the overview |
| **Technical reviewers** | The code, the notebooks and the tests | GitHub (`schirko/Model-Loop-Lab`) and the published notebooks |
| **The owner** | A record of what was learned, to talk about it confidently | These documents, `FINDINGS.md`, and the Learning Guide |

The site is not meant to be found through search engines: every page carries the portfolio's noindex tag, so people reach it only through the portfolio or a direct link.

## 3. Goals and how we'll measure them

**What we want people to do:** read the overview and at least one notebook or the findings; view or download the presentation; follow the Code link to GitHub; and, for employers, contact the owner through the portfolio.

**What the project set out to show** (all met):

| Goal | Measure | Result |
|---|---|---|
| A program can improve models on its own | Best accuracy of the evolution loop vs the plain decision tree, on the same 5,000 held-out plots | 87.26% vs 77.18% (+10.1 points), notebook 02 |
| The improvement holds up in a fair comparison | Same 50-model budget, five seeds each, against Optuna and random guessing | The loop's middle run was best (87.20% vs 87.04% and 86.32%), notebook 03 |
| Show where such loops break | Accuracy on real data when each generation learns only from made-up data | 87.26% → 64.36% in ten generations; half real data held 81.04%, notebook 04 |
| Every step explained in plain language | Every notebook step has "What we're looking for", the code, the result, "How to read it", "What it means", "What's next and why" | All four notebooks |
| Rebuildable by someone else | Disaster-Recovery plus the recovery tests | In place since 2026-11-28 |

**Measures at 3, 6 and 12 months after first use:** Not recorded. The site has no analytics of its own (see [`Security.md`](Security.md), Privacy). Open item E-046 asks the owner to set them; suggestions are times the project came up in an interview, and Code-link visits if the portfolio site ever counts them.

## 4. Alternatives and prior work

The standard asks for competitors. A portfolio project has no market, so this section lists the tools and ideas the project measures itself against, and what it does differently. Open item E-042 suggests this wording to the IntelliDec Desk.

| Alternative | What it is | What Model Loop Lab does differently |
|---|---|---|
| **Optuna** (and other hyperparameter tuners) | A widely used tuning library that learns which settings look promising | Raced head to head in notebook 03 on the same budget, seeds and scorer, instead of assuming one is better |
| **Random search** | The usual baseline for tuning | Also raced; shows how much of any "win" is luck (five seeds per method) |
| **AutoML tools** (for example auto-sklearn, TPOT, cloud AutoML services) | Automated model search, usually a black box | A small loop written in plain Python (`src/evolve.py`) whose every step can be read and explained |
| **Model-collapse research** (published studies of models trained on model-made data) | Large-scale evidence, mostly on language and image models | Shows the same effect on a small tabular dataset anyone can rerun in minutes, and measures how much real data stops it (E-037) and whether made-up data is harmful or just useless (E-038) |
| **Typical portfolio notebooks** | A single notebook that reports one high score | Four connected notebooks, a fair test set shared by every experiment, honest spread across seeds, a published site and a presentation |

## 5. Scope

**In:**
- the Forest Covertype data, sampled to 20,000 plots (15,000 for training, 5,000 held out);
- scikit-learn tree models (decision tree, random forest, extra trees), with five settings searched;
- four notebooks: baseline, evolution loop, search race, model collapse;
- a static site under schirko.com/scott/model-loop-lab, with the notebooks and findings published as web pages;
- a presentation in four formats;
- tests, and recovery documents.

**Out** (named so they don't creep in):
- deep learning and GPU work;
- other datasets, and the full 581,012-plot dataset;
- a live server or any back end. The optional live demo (M7, E-018) is planned but not needed;
- user accounts, forms, comments or any visitor data;
- search-engine optimization (pages are noindex by design);
- the satellite-imagery idea (dropped from the deck's next steps on 2026-11-30);
- editing the portfolio's own files (`scott/index.html`, `scott/styles.css`).

## 6. Constraints

- **Cost:** free. No paid services, accounts or APIs.
- **Hosting:** static files only, published through the Schirko (portfolio) repo and served by the portfolio's Coolify deployment on the VPS. The project owns only `scott/model-loop-lab/` and its card screenshot.
- **Portfolio rules:** the back bar, favicons, noindex tag and absolute `/scott/` paths on every page (checked by tests).
- **Privacy:** no personal data collected; no secrets in the project.
- **Reproducibility:** one seed (42) for every random step; packages pinned, so reruns give the same numbers.
- **Run time:** each notebook runs on the owner's PC in minutes (the longest, notebook 03, about 16 minutes).
- **Deadlines:** none recorded.

## 7. Assumptions and dependencies

| Depends on | For | If it changes |
|---|---|---|
| scikit-learn's Covertype download (original: UCI Machine Learning Repository, CC BY 4.0) | The data | Disaster-Recovery, Section 6 says how to load it from UCI instead |
| PyPI and npm | Installing the pinned packages | Versions are pinned and locked; a removed version would need an upgrade and a rerun |
| Google Fonts (Plotly 2.35.3 came from cdnjs until 2026-12-24; it is now served with the site) | Typefaces on the live pages | Fonts fall back to system fonts; local hosting is open item E-019 |
| The portfolio project and its server | Serving the site, the card and its text | Card changes go to the owner as text; Disaster-Recovery, Section 7 lists what the server must provide |
| GitHub (`schirko/Model-Loop-Lab`) | The code, and the card's Code link | The local folder and the owner's backups hold everything |
| Owner: goals and measures | Section 3 | Open item E-046 |
| Owner: brand | Section 8 | Open item E-047 |

## 8. Brand

Published as part of the owner's portfolio (schirko.com/scott), in the "Data Science Projects" section, not under an IntelliDec business. The site has its own look: spruce green for Colorado forest data, with Newsreader and Public Sans type (see [`Site-Plan.md`](Site-Plan.md), Brand guide).

Which brand it formally sits under is not recorded. Open item E-047 asks the owner to confirm.
