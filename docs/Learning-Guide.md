# Model Loop Lab: Learning Guide

What was built, why it was built that way, what was learned, and what a future developer or Claude session needs to know to carry on with confidence. Plain language throughout.

*Written 2026-12-18, when the project adopted the IntelliDec Project Documents Standard (version 9). It gathers what was spread across the Development Guide, the findings and earlier chats.*

The reasons for individual choices are in the Development Guide's [Decisions](Beginning-End-Development-Guide.md#decisions) section; this guide links there rather than repeating them.

---

## 1. The project in one paragraph

New AI is often built with help from older AI. Model Loop Lab asks two questions on public forest data:

- **Can a program improve models on its own?** Yes. A small evolution loop lifted accuracy from 77.2% (a plain decision tree) to 87.3%, and in a fair race it was the most reliable of three ways to search.
- **What happens when models learn only from made-up data?** They get worse every round: accuracy fell to 64.4% in ten generations, the rarest trees vanished first, and the made-up data still looked as varied as the real thing. Keeping real data in the mix stops the slide: half real held about 81%, a quarter real held about 77%.

The short version: *a program can improve models on its own; it needs real data to stay honest.*

## 2. What was built, piece by piece

| Piece | What it is | Why it exists |
|---|---|---|
| **The fair test** (`src/evaluate.py`) | A fixed sample of 20,000 forest plots, split 15,000 for training and 5,000 held out; every model in the project is scored on the same 5,000 plots | So every number in every notebook can be compared with every other |
| **Notebook 01** (data and baseline) | Looks at the data, then scores a plain decision tree with no tuning: 77.18% | Every later result is judged against this baseline |
| **Notebook 02** (evolution loop, `src/evolve.py`) | Ten models a generation; the best three survive; seven children each change one setting; 20 generations | The core claim: a program improves models without a person choosing settings |
| **Notebook 03** (search race, `src/race.py`) | The loop, Optuna and random guessing, each with the same 50-model budget and five seeds | Improvement only matters if it beats simpler options, and one run is mostly luck |
| **Notebook 04** (model collapse, `src/collapse.py`) | A generator (one Gaussian mixture per cover type) makes 15,000 plots a generation; each generation trains only on the last one's made-up plots; then with some real plots kept | Shows where loops break, which separates the project from hype |
| **The site** (`site/`, `scripts/build_site.py`) | Four static pages, plus every notebook and the findings published as web pages | Employers read the reasoning without installing anything |
| **The presentation** (`presentation/`) | 35 slides with speaker notes, in PowerPoint, PDF, an offline web page and slide images | The story in 12 or 20 minutes, for an interview |
| **The tests** (`tests/`) | 89 pytest tests (more as items are added) | Keep the code, the pages, the data files and the recovery document honest |
| **The documents** (`docs/`) | This guide and the others listed in section 5 | The owner and employers read them; a new session starts from them |

## 3. What was learned

### From the experiments

1. **Check the baseline before celebrating.** Always guessing the most common tree is right 48.8% of the time; the plain tree's 77.2% is the real starting line.
2. **A big gap between training and held-out scores means memorizing.** The plain tree scored 100% on its own training plots. The winner halved that gap.
3. **Most of the gain came early, by chance.** The loop's best model appeared in generation 3 and was never beaten; after that it kept proposing settings it had already tried (only 38 distinct models in 20 generations). Open item E-034 is a way to keep it exploring.
4. **One run proves little.** In the race, random guessing's final score ranged from 84.78% to 87.20% depending on the seed. Running five seeds turned "which one won" into "which one is reliable".
5. **Overall accuracy hides the rare cases.** The rare cover types (Cottonwood/willow, Aspen, Douglas-fir) were the weak spots in every notebook, and the first to disappear in the collapse loop (Cottonwood/willow recall 47.8% → 8.7%).
6. **A simple check can miss real damage.** The made-up data kept its spread (diversity 0.99–1.00) while accuracy fell 23 points. What was lost was how the features go together, not how far each one spreads.
7. **Real data is the anchor.** Any share of real data slowed the collapse, a quarter stopped it, and more was always better.

The full list, with the numbers and the notebook step behind each, is [`FINDINGS.md`](FINDINGS.md) (18 findings, finding 19 to come with E-038).

### From building it

- **Write the results file, not the numbers.** Notebooks save JSON and PNG files; the site and the deck read them. Nothing on a page or a slide is typed in by hand, so they can't drift from the notebooks.
- **Never publish a placeholder.** Notes are written only from a real run. The build skips any notebook that has no saved outputs, so building before a notebook has run drops its page.
- **Pin everything.** A different scikit-learn version can shift results slightly; pinned packages make the numbers repeatable.
- **Check the PC after every write.** Twice (B-007, B-008), files written to the PC were quietly replaced by older copies that an editor still had open. Sizes are now checked after every write.
- **Guard other people's files with code, not only rules.** The build refuses to run if anything directly in the portfolio's `scott/` folder changes (B-009).

## 4. Why the main decisions were made

The full table, with the options considered and when to revisit each, is in the Development Guide, [Decisions](Beginning-End-Development-Guide.md#decisions). The ones a new session most needs:

- **A static site, not a Streamlit app.** It needs no server, matches the owner's other portfolio projects, and costs nothing.
- **Covertype.** Why it was picked over other datasets was not recorded. How it serves the project: public, licensed for reuse (CC BY 4.0), large enough to sample, and lopsided enough (seven tree types, some rare) to make the rare-case story real.
- **A 20,000-plot stratified sample.** Notebooks finish in minutes on the owner's PC, and the rarest type keeps its share.
- **Accuracy as the one score.** Easy to explain ("right on 87 of every 100 plots"); recall per cover type is reported beside it where the rare types matter.
- **A 50-model budget with five seeds in the race**, instead of one run of 200: notebook 02 showed a single run is mostly luck.
- **A Gaussian mixture as the generator** (one per cover type). Why it was picked over other generators was not recorded. How it serves the project: it is quick to fit and easy to explain ("a few overlapping bell curves"), and the point was to show the collapse effect, not to build the best generator.

## 5. Where the documents and extra files are

**Standard documents** (all in `docs/`):

| Document | Read it for |
|---|---|
| [`Project-Brief.md`](Project-Brief.md) | Why the project exists, who it's for, scope |
| [`Beginning-End-Development-Guide.md`](Beginning-End-Development-Guide.md) | The main record: how the pieces fit, tech stack, decisions, every step and the change log |
| [`Site-Milestones.md`](Site-Milestones.md) | Where each milestone stands (IntelliDec Desk reads it) |
| [`Enhancements-and-Bugs.md`](Enhancements-and-Bugs.md) | The task list (IntelliDec Desk reads it) |
| [`Technical-Design.md`](Technical-Design.md) | How the code is built: parts, data files, commands, business rules and the test behind each |
| [`Training-Guide.md`](Training-Guide.md) | Running the project day to day, and upkeep |
| [`Fallback-Guide.md`](Fallback-Guide.md) | Rebuilding the code and local setup on a new PC |
| [`Disaster-Recovery.md`](Disaster-Recovery.md) | Rebuilding everything, including the published site and the card |
| [`Security.md`](Security.md) | Protections, secrets (none), privacy |
| [`Site-Plan.md`](Site-Plan.md) | The pages, the look, phone behaviour |
| [`Users-Manual.md`](Users-Manual.md) | How visitors use the site |
| [`Pre-Launch-Checklist.md`](Pre-Launch-Checklist.md) | Checks before each big release |

**Extra files this project keeps** (not in the standard; listed here so a new session can find them):

| File | What it is |
|---|---|
| [`FINDINGS.md`](FINDINGS.md) | Every finding in plain language, with a word list; published on the site as `docs/FINDINGS.html` |
| [`PRESENTATION_PLAN.md`](PRESENTATION_PLAN.md) | The slide-by-slide plan for the deck: label, headline, visual, callouts, source line and speaker notes for every slide |
| `scripts/make_nb_01.py` to `make_nb_04.py` | Regenerate each notebook, with all its notes, from code |
| `scripts/portfolio_screenshot.js` | Takes the portfolio card screenshot |
| `presentation/theme.js` | Writes the deck's colors into the PowerPoint theme |
| `README.md` (project root) | What the project is, how to run it, and links to these documents |

**Credits.** No outside images are used, so there is no `credits.csv` (open item E-045 suggests the standard cover data and fonts too). The outside material is:
- the Forest Covertype data (Blackard and Dean, U.S. Forest Service and Colorado State University, via the UCI Machine Learning Repository, CC BY 4.0). The overview and the deck name the source but not the licence; open item E-053 adds it;
- the Newsreader and Public Sans fonts (Google Fonts, SIL Open Font License);
- Plotly (MIT licence).

## 6. AI agents and Claude skills

None are built yet. This project's repeated jobs are:
- the monthly baseline routine;
- answering IntelliDec Desk's letters;
- the build-and-publish cycle: build, commit only this project's paths in the Schirko repo, then check the live pages.

The last one is the same for every portfolio project on schirko.com, so it is proposed to the Desk as one shared skill (E-071) rather than built here. Any agent or skill built later is documented here: what it does, which model, how it was tested.

**Where the notebooks are:** in `notebooks\` (four, numbered in the order they run). The scripts that write them are `scripts\make_nb_0N.py`.

## 7. Rules for working on this project

These are this project's own rules. They come from the owner's instructions and from bugs already met. A new session follows them from the first step.

1. **Never write `scott/index.html`.** This project owns only `Schirko\scott\model-loop-lab\` and `Schirko\scott\images\screenshots\model-loop-lab.png`. The portfolio project owns `index.html`, `styles.css`, `backbar.css` and the favicons. If the card needs changing, give the owner the new text and the owner passes it on. When committing the Schirko repo, add only those two paths, never `git add scott`.
2. **Call Python by its path:** `.venv\Scripts\python`. A plain `python` can run another project's environment on this PC (B-006). Every command block starts with `cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1`.
3. **The owner runs git.** Give the commands in one or two copy-ready blocks.
4. **No notes before a real run.** "What it means" notes, findings, slides and site text are written only from a notebook's saved results. Don't build the site while a notebook is unexecuted: the build skips it and its page disappears.
5. **Every notebook step uses the same layout:** what we're looking for, the code, its result, how to read it, what it means, and what's next and why.
6. **Recovery rule.** Any change that adds, removes or changes a file, package, tool or published page updates `docs/Disaster-Recovery.md` in the same change. `tests/test_recovery_docs.py` fails otherwise.
7. **Testing rule.** New Python gets pytest tests, and the full suite passes before an item is closed.
8. **Check every write to the PC.** After writing a file, confirm its size on the PC. If PyCharm says a file changed on disk, choose "Load File System Changes", never "Keep" (B-007, B-008).
9. **Text-only notebook changes don't need a rerun.** Replace the markdown cells in the executed notebook and confirm the code cells are unchanged, so the saved outputs stay valid.
10. **The repo is `schirko/Model-Loop-Lab`, the folder is `model-loop-lab`.** The site path, `SLUG` and `SITE_DIR` keep the lower-case name; only the GitHub links use the repo name (`REPO_URL` in the build).
11. **Use Claude helper agents only when the owner says so.**
12. **No inline scripts and no outside scripts on the project's pages.** Every script is a file in `site/assets/`, so the pages work under a strict Content-Security-Policy on schirko.com (tested; security checklist S11, S24).
13. **Coding baseline.** New and changed code meets IntelliDec's coding baseline: the checks git runs by itself must pass (Ruff, gitleaks, the notebook check, tests at push), so every project is reviewed the same way. Exceptions to the Ruff rules are written in `pyproject.toml` with the reason.
14. **Documents** follow the IntelliDec Project Documents Standard. People are named by role ("the owner"). Items waiting on the owner start "Owner:". Suggestions about the standard start "Desk:".
