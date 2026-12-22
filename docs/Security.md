# Model Loop Lab: Security

Every protection and check in the project: what could go wrong, what guards against it, where it is set and how it was tested.

*Written 2026-12-18, when the project adopted the IntelliDec Project Documents Standard (version 9). It records the protections built since 2026-11-15, most of which were documented only in the Development Guide until now.*

**In short:** Model Loop Lab is a static website and a set of notebooks. It has no server code, database, login, form, cookie, API key or password. The main risks are not break-ins. They are:
- damaging files that belong to the portfolio;
- publishing something that shouldn't be public;
- outside code (packages, CDNs) changing under the project.

---

## 1. Threat model

| What could go wrong | Who or what might cause it | How likely | Impact |
|---|---|---|---|
| The build overwrites the portfolio's own files (`scott/index.html`, `styles.css`) | This project's build or a mistaken command (reported once, B-009; not this build that time) | Low, guarded | High: the portfolio's edits are lost |
| A whole-folder commit (`git add scott`) publishes another project's half-finished work | The owner, following ADD-A-PROJECT.md §5's example | Medium | Medium |
| A secret or local setting is committed or published | A future change that adds a key to the project | Low: there are none today | High |
| Personal details appear on a public page (the owner's email, PC paths, user name) | Notebook output, a warning message, a document published by the build | Medium: two published notebooks show local paths today (B-011) | Low to medium |
| A tampered or changed package alters results or the site | A compromised or changed PyPI or npm package | Low | Medium |
| A CDN script is changed or removed (Plotly on cdnjs, Google Fonts) | The CDN, or an attacker who compromises it | Low | Medium: charts stop drawing, or run changed code |
| The data source changes or disappears | scikit-learn's mirror or UCI | Low | Low: results are committed; recovery steps exist |
| The live site is defaced or goes down | Attack on the VPS, Coolify or the portfolio repo | Low | High, but owned by the portfolio project |
| A search engine indexes the pages | Crawlers | Low | Low: the pages are meant for direct links only |

## 2. Controls

| Protection | What it does | Where it is set | How it was tested |
|---|---|---|---|
| **Build writes only to its own folder** | Refuses any `SITE_DIR` not named `model-loop-lab` and any parent folder that doesn't exist | `scripts/build_site.py`, `check_target()` | `test_check_target_refuses_wrong_folder` |
| **Portfolio guard** | Fingerprints every file directly in `scott/` before the build and stops with an error if any changed | `scripts/build_site.py`, `portfolio_fingerprint()` and `build()` (B-009, 2026-12-08) | `test_build_stops_if_portfolio_files_change`, `test_build_never_touches_portfolio_files` |
| **No code names the portfolio page** | No script in the project refers to the portfolio's `index.html` | Rule in `docs/Disaster-Recovery.md` (top) and the Learning Guide | `test_no_project_code_names_the_portfolio_page` |
| **Commit only this project's paths** | `git add scott/model-loop-lab scott/images/screenshots/model-loop-lab.png`, never `git add scott` | Disaster-Recovery, Section 5; every git block given to the owner | Followed in every publish since 2026-11-15 |
| **noindex on every page** | `<meta name="robots" content="noindex, nofollow">`, as the portfolio requires | Each page in `site/`; added to published notebooks and findings by the build | `test_page_has_portfolio_markers`; the build checks every page it writes |
| **Only real results are published** | `save_web_result()` accepts only the four names the site reads and always marks files `"sample": false`; the build skips notebooks with no outputs | `src/web_results.py`, `scripts/build_site.py` | `tests/test_web_results.py`, `test_publish_notebooks_skips_unrun_notebooks`, `test_overview_has_no_sample_numbers` |
| **Pinned packages** | Exact versions for every Python and Node package, plus a full lock file | `requirements.txt`, `requirements-lock.txt`, `requirements-presentation.txt`, `presentation/package.json` and `package-lock.json` | `test_python_packages_are_pinned`, `test_lock_file_covers_the_direct_packages`, `test_node_packages_are_pinned` |
| **Deck uses nothing outside the project** | `build_deck.js` loads no code through environment paths | `presentation/build_deck.js`, `presentation/theme.js` | `test_deck_needs_nothing_outside_the_project` |
| **Ignored files** | `.env`, `.venv/`, `data/`, `.idea/`, `presentation/out/`, `presentation/node_modules/` never reach Git | `.gitignore` | `.gitignore` read 2026-12-18; `git status` is checked before each commit (section 6) |
| **Plotly pinned by version** | The page loads a fixed file, `plotly.js/2.35.3/plotly-basic.min.js`, not "latest" | The chart pages in `site/` (The loop works, Where loops break); the overview uses saved PNG charts and loads no Plotly | Checked by reading the pages; local hosting is open item E-019 |
| **Recovery document kept current** | A new file or a loose package fails the tests | `tests/test_recovery_docs.py` | Runs with the full suite |

**Security alerts on the packages** (GitHub Dependabot, checked 2026-12-22):

| Alert | Package (how it gets in) | What was done |
|---|---|---|
| #1 ICNS parser infinite loop; #2 JXL and HEIF parser infinite loops (High) | `image-size` 1.2.1, pulled in by pptxgenjs 4.0.1 (the newest pptxgenjs still asks for 1.x, and no fixed 1.x exists) | Overridden to `image-size` 2.4.0 in `presentation/package.json` ("overrides"), which fixes both. pptxgenjs never loads image-size (its code asks for a different module), and the deck only reads the project's own PNG charts, so the risk was never reachable; the override clears it anyway. Checked: `npm audit` finds 0 vulnerabilities, and a test deck with a chart image builds |
| #3 ImageMath integer division and modulo crash (Moderate) | `pillow` 13.0.0, pulled in by matplotlib to save the notebook charts | No fixed release on PyPI yet (13.0.0 is the newest, checked 2026-12-22). Not reachable: the project never uses ImageMath and never opens TIFF files from outside; Pillow only writes its own charts. Raise the pin when a fixed release appears (open item E-059), rerun the notebooks and compare the numbers |

**Not yet in place:**
- **Subresource Integrity (SRI) hash on the Plotly script.** Without it, a changed CDN file would run unnoticed. Hosting the script locally (E-019) removes the need.
- **A Content-Security-Policy.** This belongs to the portfolio's server. Disaster-Recovery, Section 7 notes that any policy must allow cdnjs and Google Fonts.

## 3. Secrets

**There are none.** No passwords, API keys, tokens, database URLs or paid accounts are used.

| Name | Where it lives | Secret? |
|---|---|---|
| `SITE_DIR` | `.env` in the project folder (ignored by Git; template in `.env.example`) | No: a local folder path, kept out of Git only because it differs per PC |

**Outside accounts the project relies on** (the accounts themselves are the owner's and outside this project; no keys are stored in the project):
- GitHub, for the code;
- the Schirko repo and the VPS with Coolify, for publishing.

If a secret is ever needed (for example for the optional live demo, E-018), it goes in a Coolify environment variable, is named here and in Disaster-Recovery, and its value never appears in any file or chat.

## 4. Outside downloads and hosted code

| What | From | When | Pinned? |
|---|---|---|---|
| Forest Covertype data (about 11 MB) | scikit-learn's `fetch_covtype` mirror; original at the UCI Machine Learning Repository | First run of notebook 01, cached in `data/` (not committed) | Fixed dataset; the sample and split use seed 42 |
| Python packages | PyPI | `pip install -r requirements-lock.txt` | Yes, every package (`==`) |
| Node packages (pptxgenjs, jszip, playwright, two font packages, plotly.js-basic-dist-min) | npm | `npm ci` in `presentation/` | Yes, exact versions and a lock file |
| Chromium for the card screenshot | Playwright's download | `npx playwright install chromium` | Follows Playwright 1.63.0 |
| Plotly 2.35.3 (basic bundle) | cdnjs, loaded by visitors' browsers | Every page view | Version in the URL; no SRI hash (see section 2) |
| Newsreader and Public Sans fonts | Google Fonts, loaded by visitors' browsers | Every page view | No; pages fall back to system fonts |

**No AI models are downloaded or used.** The project trains its own small scikit-learn models in the notebooks; no local language models (Ollama) or outside AI services are part of it.

## 5. Privacy and legal

**Personal data collected:** none. The site has no forms, accounts, comments, cookies or scripts of its own that send data anywhere. Visitors' browsers do contact cdnjs and Google Fonts, which can see their IP address. Hosting the files locally (E-019) would end that.

**Analytics:** none in this project. Whether schirko.com's server or Coolify keeps access logs or analytics is not known to this project: open item E-048 asks the owner.

**Privacy policy, terms and cookie notice:** none on this project's pages. The site sits inside the owner's portfolio, which owns the shared header bar, any policy pages and the server. With no data collected and no cookies set, no cookie notice is needed. Open item E-040 asks the IntelliDec Desk how the standard should treat projects inside the portfolio.

**Personal details on public pages:**
- The overview's byline and footer and the presentation's cover carry the owner's name on purpose: the portfolio exists to show employers the owner's work (E-040).
- No email address, photo or phone number appears.
- Two published notebooks show local PC paths, including the Windows user folder, in warning messages (B-011, open).

**Data licence:** Forest Covertype is CC BY 4.0. The pages credit its source; adding the licence itself is open item E-053.

**Accessibility target:** WCAG 2.1 AA. Built in so far:
- light and dark mode;
- readable contrast in the palette;
- alt text on images;
- a phone layout.

A full check against the target has not been done; that is open item E-052 (Pre-Launch item 6).

## 6. Checklist before each push

Run before every `git push` of this repo, and before each publish to the Schirko repo.

- [ ] `git status` shows no `.env`, `.venv/`, `data/`, `.idea/`, `presentation/node_modules/` or `presentation/out/` files staged.
- [ ] No new file holds a password, key, token, personal email or admin path. If a secret was ever needed, it is in Coolify and named in section 3, never written down.
- [ ] `.venv\Scripts\python -m pytest -q` passes in full.
- [ ] If any file, package, tool or published page changed, `docs/Disaster-Recovery.md` changed in the same commit (the recovery tests check the file list and pins).
- [ ] For the Schirko repo: only `scott/model-loop-lab` and `scott/images/screenshots/model-loop-lab.png` are staged (`git status` before committing), never `scott/index.html` or `scott/styles.css`.
- [ ] Any notebook re-run since the last publish shows no new local paths or personal details in its output (B-011).

## Change history

| Date | Change | How it was checked |
|---|---|---|
| 2026-12-22 | Dependabot alerts #1 to #3 handled: `image-size` overridden to 2.4.0; Pillow waits for a fixed release (E-059) | `npm audit` 0 vulnerabilities; a test deck built; PyPI checked for a newer Pillow |
| 2026-12-18 | Created from the existing protections (build target check, portfolio guard, noindex, pinned packages, ignored files). Found B-011 (local paths in two published notebooks) while checking. | Every listed test exists in `tests/`; notebook outputs searched for paths and names |
