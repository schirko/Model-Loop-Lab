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
| An outside file is changed or removed (Google Fonts; Plotly came from cdnjs until 2026-12-24) | The CDN, or an attacker who compromises it | Low | Low since Plotly is served from the project's own files: fonts fall back to system fonts |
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
| **Plotly served from the project's own files** (since 2026-12-24) | The chart pages load `site/assets/plotly-basic-2.35.3.min.js`, copied from the pinned npm package `plotly.js-basic-dist-min` 2.35.3, so no script runs from another site and visitors' browsers don't contact cdnjs | `site/loop/index.html`, `site/collapse/index.html`, `site/assets/` | `test_pages_load_no_outside_scripts_and_no_inline_script`; both chart pages opened in a browser with no errors, 2026-12-24 |
| **No inline scripts or handlers** (since 2026-12-24) | Every page script is a file in `site/assets/` (`charts.js`, `loop.js`, `collapse.js`, `figures.js`), so the pages work under a strict Content-Security-Policy set by the host. The offline presentation page, a single downloaded file, is the one exception | `site/` pages | The same test; the published notebook pages still carry nbconvert's own inline scripts (E-061) |
| **Warnings left out of published notebooks** (B-011, 2026-12-24) | Library warnings can name local folders on the PC; `without_warnings()` drops stderr warning output when the build publishes a notebook (the notebook file keeps it) | `scripts/build_site.py` | `test_published_notebooks_leave_out_warning_messages`; the four real notebooks checked: no local paths left, 2026-12-24 |
| **Local preview on this PC only** (2026-12-24) | The preview server is started with `--bind 127.0.0.1`, so it isn't reachable from the home network | Training Guide section 4, Disaster-Recovery Section 5 | Commands read 2026-12-24 (security checklist S53) |
| **Recovery document kept current** | A new file or a loose package fails the tests | `tests/test_recovery_docs.py` | Runs with the full suite |

**Security alerts on the packages** (GitHub Dependabot, checked 2026-12-22 and 2026-12-30):

| Alert | Package (how it gets in) | What was done |
|---|---|---|
| #1 ICNS parser infinite loop; #2 JXL and HEIF parser infinite loops (High) | `image-size` 1.2.1, pulled in by pptxgenjs 4.0.1 (the newest pptxgenjs still asks for 1.x, and no fixed 1.x exists) | Overridden to `image-size` 2.4.0 in `presentation/package.json` ("overrides"), which fixes both. pptxgenjs never loads image-size (its code asks for a different module), and the deck only reads the project's own PNG charts, so the risk was never reachable; the override clears it anyway. Checked: `npm audit` finds 0 vulnerabilities, and a test deck with a chart image builds |
| #3 ImageMath integer division and modulo crash (Moderate) | `pillow` 13.0.0, pulled in by matplotlib to save the notebook charts | No fixed release on PyPI yet (13.0.0 is the newest, checked 2026-12-22). Not reachable: the project never uses ImageMath and never opens TIFF files from outside; Pillow only writes its own charts. Raise the pin when a fixed release appears (open item E-059), rerun the notebooks and compare the numbers |
| #4 `bleach.linkify(..., parse_email=True)` CPU exhaustion, GHSA-g75f-g53v-794x (Moderate; reported 2026-12-30) | `bleach` 6.4.0, pulled in by nbconvert to publish the notebooks as web pages | No fixed release (the advisory lists none). Not reachable: nbconvert only calls `bleach.clean()`, never `linkify` (checked in nbconvert's own code, 2026-12-30). The owner dismissed the alert on GitHub as "Vulnerable code is not actually used" (2026-12-30, E-078). The monthly `pip-audit` (E-060) shows when a fixed release appears |

**Not yet in place:**
- **Fonts from Google Fonts.** The stylesheet and font files still come from Google (no integrity hash is possible for Google's font stylesheet). Hosting them locally is open item E-019.
- **A Content-Security-Policy.** This belongs to the portfolio's server. Disaster-Recovery, Section 7 notes that any policy must allow Google Fonts; the project's pages (apart from the published notebooks, E-061) need no inline scripts.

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
| Plotly 2.35.3 (basic bundle) | Copied once from the pinned npm package into `site/assets/` and served with the site (until 2026-12-24 visitors' browsers loaded it from cdnjs) | Every page view, from schirko.com | Yes: the file name carries the version, and it is committed |
| Newsreader and Public Sans fonts | Google Fonts, loaded by visitors' browsers | Every page view | No; pages fall back to system fonts |

**No AI models are downloaded or used.** The project trains its own small scikit-learn models in the notebooks; no local language models (Ollama) or outside AI services are part of it.

## 5. Privacy and legal

**Personal data collected:** none. The site has no forms, accounts, comments, cookies or scripts of its own that send data anywhere. Visitors' browsers contact Google Fonts, which can see their IP address (cdnjs no longer, since 2026-12-24). Hosting the fonts locally (E-019) would end that.

**Analytics:** none in this project. Whether schirko.com's server or Coolify keeps access logs or analytics is not known to this project: open item E-048 asks the owner.

**Privacy policy, terms and cookie notice:** none on this project's pages. The site sits inside the owner's portfolio, which owns the shared header bar, any policy pages and the server. With no data collected and no cookies set, no cookie notice is needed. Open item E-040 asks the IntelliDec Desk how the standard should treat projects inside the portfolio.

**Personal details on public pages:**
- The overview's byline and footer and the presentation's cover carry the owner's name on purpose: the portfolio exists to show employers the owner's work (E-040).
- No email address, photo or phone number appears.
- Two published notebooks showed local PC paths, including the Windows user folder, in warning messages. Fixed 2026-12-24 (B-011): the build leaves warnings out; checked live the same day.

**Data licence:** Forest Covertype is CC BY 4.0. The pages credit its source; adding the licence itself is open item E-053.

**Accessibility target:** WCAG 2.1 AA. Built in so far:
- light and dark mode;
- readable contrast in the palette;
- alt text on images;
- a phone layout.

A full check against the target has not been done; that is open item E-052 (Pre-Launch item 6).

## Incident plan

The emergency plan (site down, defaced or hacked, bot traffic, who to contact) is in `Disaster-Recovery.md`, Section 12. This project holds no personal data and no secrets, so there is no one to notify about a data breach; the host's own plan is schirko.com's and the shared server's (`B:\Development\Python\IntelliDec-Desk\docs\Shared-Infrastructure-Recovery.md`).

## 6. Checklist before each push

Run before every `git push` of this repo, and before each publish to the Schirko repo.

- [ ] No `.env` or secret file staged: `git diff --cached --name-only | Select-String -Pattern "\.env|secret|key|credentials"` prints nothing.
- [ ] `git status` shows no `.env`, `.venv/`, `data/`, `.idea/`, `presentation/node_modules/` or `presentation/out/` files staged.
- [ ] No new file holds a password, key, token, personal email or admin path. If a secret was ever needed, it is in Coolify and named in section 3, never written down.
- [ ] `.venv\Scripts\python -m pytest -q` passes in full.
- [ ] If any file, package, tool or published page changed, `docs/Disaster-Recovery.md` changed in the same commit (the recovery tests check the file list and pins).
- [ ] For the Schirko repo: only `scott/model-loop-lab` and `scott/images/screenshots/model-loop-lab.png` are staged (`git status` before committing), never `scott/index.html` or `scott/styles.css`.
- [ ] Any notebook re-run since the last publish shows no new local paths or personal details in its output (B-011).

## Change history

| Date | Change | How it was checked |
|---|---|---|
| 2026-12-30 | Dependabot alert #4 (bleach) checked and dismissed as not reached (E-078) | `pip-audit` on the locked packages (Claude's workspace) named bleach 6.4.0; nbconvert's code calls only `bleach.clean()`; the owner confirmed on GitHub that the alert names bleach, then dismissed it |
| 2026-12-27 | S46 Done: no deploy keys on the repository (E-062) | The owner opened the repository's Settings → Deploy keys on GitHub: the list is empty |
| 2026-12-27 | Coding baseline adopted: gitleaks runs on every commit once the owner installs it (E-070), adding to section 6's before-push check; Ruff's security rules (S) run on every commit | `ruff check` clean over the whole project |
| 2026-12-24 | Published and checked live: Plotly from the site, no inline scripts, no local paths in notebooks 01 and 03; S17 Done, B-011 closed | Both chart pages and two notebook pages read on schirko.com in the browser pane |
| 2026-12-24 | IntelliDec security checklist version 3 recorded (section below). Plotly served from the project's own files; inline scripts and handlers moved into `site/assets/`; warnings left out of published notebooks (B-011); local preview bound to 127.0.0.1; secret-pattern line added to the before-push check; Incident plan section added | `pip-audit` (Pillow only, E-059); git history scanned for secrets (27 commits, nothing found); fresh clone, locked packages, 98 tests passed; chart pages opened with no errors |
| 2026-12-22 | Dependabot alerts #1 to #3 handled: `image-size` overridden to 2.4.0; Pillow waits for a fixed release (E-059) | `npm audit` 0 vulnerabilities; a test deck built; PyPI checked for a newer Pillow |
| 2026-12-18 | Created from the existing protections (build target check, portfolio guard, noindex, pinned packages, ignored files). Found B-011 (local paths in two published notebooks) while checking. | Every listed test exists in `tests/`; notebook outputs searched for paths and names |

## Security checklist (checklist version 3)

From the IntelliDec security checklist, `B:\Development\Python\IntelliDec-Desk\docs\Security-Checklist.md`,
which says how to check each item. **Status:** Done, Partly, Not yet, Doesn't apply (with a short reason) or Shared
(the company server, the PC, or in a suite the suite core's Security.md). **Evidence:** where it's set and how it
was checked, with the date, or "see
Controls: <row>"; never a secret, a password, the admin path or the detail of an open weakness. **Task:** the
Enhancements-and-Bugs item for every Partly or Not yet. Not every item applies to every project.
Recorded 2026-12-24.

*Hosted by schirko.com (the Schirko project): the domain, server, TLS, headers, firewall and uptime monitoring are set there and recorded in its Security.md. This project builds static pages into `Schirko\scott\model-loop-lab\`; it has no sign-in, forms, payments, uploads, email, database or server code.*
*Adds for schirko.com's S40: Google Fonts (visitors' IP addresses). Since 2026-12-24 nothing else: Plotly is served from the site itself.*
*AI tag: the project trains its own classical models (scikit-learn), so S50, S51 and S53 apply; no model reads outside text, takes actions or answers users, so S41 to S44, S49 and S52 don't.*

### A. Transport and encryption

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S1 | HTTPS everywhere | Site, Server | Shared (project: schirko.com) | See the Hosted by line. The project's pages use only absolute `/scott/` paths and `https://` links (tested: `test_page_has_portfolio_markers`, `test_github_links_use_the_repo_name`), so they add no mixed content | |
| S2 | TLS hardened | Site, Server | Shared (project: schirko.com) | See the Hosted by line | |
| S3 | Certificates and HSTS | Site, Server | Shared (project: schirko.com) | See the Hosted by line | |

### B. Accounts, sign-in and access

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S4 | MFA on every account that controls the project | All | Shared (server) | The only account is GitHub (`schirko`), shared by every project: Shared-Infrastructure-Recovery.md, section 3. The project has no accounts of its own (Security.md section 3) | |
| S5 | Passwords for the project's own users | Accounts | Doesn't apply | No user accounts or sign-in | |
| S6 | Sessions and cookies | Accounts | Doesn't apply | No sign-in; the pages set no cookies | |
| S7 | Authorization on every request | Accounts | Doesn't apply | No accounts; every page is public by design | |
| S8 | Sign-in and recovery flows | Accounts | Doesn't apply | No sign-in | |
| S9 | Admin pages | Site, Accounts | Doesn't apply | Static pages only; no admin page, admin path or admin action | |

### C. Input handling and application defenses

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S10 | No injection | All with code that takes input | Doesn't apply | No code takes outside input: the build reads only the project's own notebooks, results and documents; no database, no `shell=True` (code searched 2026-12-24) | |
| S11 | No cross-site scripting | Site | Partly | The project's pages have no inline scripts or handlers and no user input (see Controls: No inline scripts or handlers; live, checked on schirko.com 2026-12-24); charts fill the page only from the project's own JSON files. The published notebook pages still carry nbconvert's inline scripts, which a strict CSP on schirko.com would block | E-061 |
| S12 | CSRF protection | Accounts | Doesn't apply | No forms and nothing that changes state | |
| S13 | Safe file uploads | Uploads | Doesn't apply | No uploads | |
| S14 | Outbound requests are fenced (SSRF) | All that fetch URLs | Doesn't apply | No server code fetches URLs; the pages fetch only their own `/scott/model-loop-lab/data/*.json` | |
| S15 | No open redirects | Site | Doesn't apply | No redirects and no "next" parameters on any page | |
| S16 | CORS is narrow | Site, Server | Shared (project: schirko.com) | See the Hosted by line; the pages make no cross-origin requests of their own | |
| S17 | Errors fail safe | All with code | Done | The build stops before writing anything if the target is wrong or the portfolio's files changed (see Controls: Build writes only to its own folder, Portfolio guard); a chart that can't load shows a plain message (`MLL.showError`). Published notebooks leave out warnings that named local folders (see Controls: Warnings left out of published notebooks): live, checked on schirko.com 2026-12-24 (notebooks 01 and 03 show no local paths) | |
| S18 | Webhooks are verified | Payments | Doesn't apply | No payments or webhooks | |
| S19 | Card data never touches our server | Payments | Doesn't apply | No payments | |

### D. Configuration, software and supply chain

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S20 | Kept up to date and minimal | All | Partly | Every package pinned (see Controls: Pinned packages). Compared with the latest releases 2026-12-24: four Python pins (one changes results, so the notebooks must be rerun) and five Node pins are behind; none is a security fix. The pins were last raised 2026-11-28 | E-060 |
| S21 | Dependency scanning | All | Done | 2026-12-24: `pip-audit` on `requirements-lock.txt` finds one advisory, Pillow, with no fixed release; not reachable (Pillow only saves the project's own charts; ImageMath and outside TIFF files are never used), tracked as E-059. 2026-12-30: a second, bleach (GHSA-g75f-g53v-794x), also with no fixed release and not reachable (nbconvert never calls `linkify`); alert #4 dismissed (E-078). `npm audit`: 0 (2026-12-22, after the `image-size` override). GitHub Dependabot alerts are on (section 4 above) | |
| S22 | Secure configuration, no defaults | All, Server | Shared (project: schirko.com) | See the Hosted by line. The project ships no server, debug mode or default accounts | |
| S23 | Security headers | Site | Shared (project: schirko.com) | See the Hosted by line. The project's own part, pages that work under a strict policy, is S11 | |
| S24 | Outside scripts kept few and pinned | Site | Partly | No outside scripts: Plotly is served from the site (see Controls: Plotly served from the project's own files); live, checked on schirko.com 2026-12-24 (both chart pages load only `/scott/model-loop-lab/assets/` scripts, and their charts draw). One outside file remains: the Google Fonts stylesheet and fonts | E-019 |

### E. Network, infrastructure and perimeter

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S25 | Web Application Firewall | Site, Server | Shared (project: schirko.com) | See the Hosted by line | |
| S26 | Rate limiting, bots and DDoS | Site, Server | Shared (project: schirko.com) | See the Hosted by line. Static, public pages with no forms or per-request work, so nothing of the project's own needs a rate limit | |
| S27 | Server hardened | Server (usually Shared) | Shared (server) | Shared-Infrastructure-Recovery.md, section 5 | |
| S28 | Containers | Server | Shared (project: schirko.com) | See the Hosted by line | |
| S29 | Database protected | Server | Doesn't apply | No database | |
| S30 | DNS and domain | Site | Shared (project: schirko.com) | See the Hosted by line | |
| S31 | Email authentication | Email, Site | Doesn't apply | The project sends no email; schirko.com's own records are the Schirko project's | |

### F. Monitoring, detection and recovery

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S32 | Malware and file integrity | Site, Server | Shared (project: schirko.com) | See the Hosted by line. The project's pages are built from git and committed; nothing is edited on the server | |
| S33 | Security logging and alerts | Accounts, Server | Doesn't apply | No sign-in, admin, payments or accounts; the server's logs are schirko.com's | |
| S34 | Backups tested | All with data | Partly | All data is public and downloaded again (Covertype). Part 1, 2026-12-24: a fresh clone of the repository with the locked packages ran the full suite, 98 passed (Claude's workspace, Python 3.13). Part 2, a full rebuild on the owner's PC (data downloaded again, notebooks run) is not yet dated in Disaster-Recovery.md, Section 13 | E-050 |
| S35 | Secrets managed | All | Done | The project has no secrets (section 3 above). Git history scanned 2026-12-24 with the checklist's two pattern searches over all 27 commits: nothing found; no `.env` or credentials file was ever committed. Full-history `gitleaks git --redact` (gitleaks 8.30.1, coding baseline adoption) 2026-12-27: 29 commits, no leaks; `gitleaks dir` over the working files: no leaks | |
| S36 | Security testing | Site, Accounts | Done | Review of the build, pages and scripts against the OWASP Top 10, 2026-12-24 (this checklist); findings fixed or on the task list (B-011, E-019, E-060, E-061). Header, TLS and live scans of schirko.com are the Schirko project's | |
| S37 | Incident plan | Site, Accounts | Done | Section "Incident plan" above, pointing to Disaster-Recovery.md, Section 12 | |
| S48 | Uptime and health monitoring | Site, Server | Shared (project: schirko.com) | See the Hosted by line | |

### G. Privacy and personal data

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S38 | Personal data inventory and minimization | Accounts, Site | Done | Nothing is collected: no forms, accounts, cookies or analytics of the project's own (section 5 above) | |
| S39 | Deletion and export | Accounts | Doesn't apply | No user data | |
| S40 | Policies match reality | Site | Shared (project: schirko.com) | The policies and the processor list are schirko.com's; this project adds Google Fonts (see the Adds line) | |

### H. AI, Claude and local models

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S41 | Outside text is data, never instructions | AI | Doesn't apply | The project's models are scikit-learn classifiers; no model reads outside text | |
| S42 | Model output is checked before use | AI | Doesn't apply | No language model; every number shown comes from code and saved results | |
| S43 | MCP servers and connectors are scoped | AI | Doesn't apply | The project runs no MCP server | |
| S44 | What goes into and comes out of AI services is controlled | AI | Doesn't apply | No outside AI service is called | |
| S49 | A person approves high-impact actions | AI | Doesn't apply | No agent or AI feature takes actions | |
| S50 | AI supply chain | AI | Done | Classical models only, from pinned libraries: see S21 | |
| S51 | Training and retrieval data can be trusted (poisoning) | AI | Done | One dataset, Forest Covertype (UCI, via scikit-learn's `fetch_covtype`), recorded in the Development Guide (Part 1) and Disaster-Recovery, Section 6; only the project's own code samples and splits it (seed 42); notebook 01 checks its shape, classes and missing values before any model is trained | |
| S52 | Hidden context is assumed public | AI | Doesn't apply | No prompts, system instructions or tool descriptions | |
| S53 | Local servers aren't exposed | AI, Local | Done | Fixed 2026-12-24: the preview server (`http.server`) now starts with `--bind 127.0.0.1` (it listened on every network address before); see Controls: Local preview on this PC only. Notebooks run in PyCharm's own Jupyter server: Shared (the PC). No Ollama, Streamlit or other server | |

### I. Code, repository and the PC

| ID | Check | Applies to | Status | Evidence | Task |
|---|---|---|---|---|---|
| S45 | Before each push | All | Done | Section 6 above; the secret-pattern line was added 2026-12-24 | |
| S46 | Repository settings | All | Done | Public on purpose (the portfolio card links the code); Dependabot alerts on (alerts handled 2026-12-22); history scan dated (S35). The owner checked the repository's deploy keys on 2026-12-27: none are set | — |
| S47 | The PC | All (Shared) | Shared | Recorded once for the PC in IntelliDec Desk's Security.md | |

