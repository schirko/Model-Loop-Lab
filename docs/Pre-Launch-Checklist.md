# Model Loop Lab: Pre-Launch Checklist

The checks to pass before going live, and again before each big release (a new notebook, a new site section, a rebuilt presentation).

*Written after the fact (2026-12-18): records the project as it is, not as it was planned. The site went live on 2026-11-15 with sample data and with real results on 2026-11-28, before this checklist existed. Following the standard (section 3.9), it was worked through once on 2026-12-18:*
- *each item already met is dated with the day it was met (from the Development Guide) or checked;*
- *each item not yet met is an open item in [`Enhancements-and-Bugs.md`](Enhancements-and-Bugs.md);*
- *items that belong to the portfolio (schirko.com's server, footer, policies and analytics) say so. This project may not edit those files (Learning Guide, rule 1); open item E-040 asks the IntelliDec Desk how the standard should treat them.*

**Launch** for this site was the public go-live of 2026-11-15, and the real-results release of 2026-11-28 (card set to Live).

---

| # | Check | How to check it | Passed | Notes |
|---|---|---|---|---|
| 1 | **Content.** Every page in the Site-Plan is Live; no placeholder text; contact details are right | Site-Plan page table; `test_overview_has_no_sample_numbers`; read each page | [ ] Partly: 2026-11-28 | Every page has real results, and no "Sample data" tag or "Written from the real run" placeholder was published as of the last publish. Notebook 04's Step 9 still holds placeholders on the PC, so the site must not be rebuilt before E-038's notes are written. **Open:** the overview's "More" list still mentions sample data (B-010); the collapse page's description is out of date (B-012); notebook 04 and the collapse page wait for E-038's notes. The project pages carry no contact details; contact is through the portfolio |
| 2 | **Links and forms.** No broken links; every form sends and arrives | Click every link and download (E-054); there are no forms | [ ] Partly | No forms on the site, so the form check doesn't apply. Code links were updated for the repo rename and are tested (`test_github_links_use_the_repo_name`, 2026-12-10). A full link check is E-054 |
| 3 | **Mobile.** Checked on a phone and a tablet; menus and tables work | Open each page on a real phone and tablet | [ ] | Phone layout built and checked at phone width in the first render check (B-002, B-003 fixed 2026-11-15). A check on real devices is E-049 (Owner) |
| 4 | **Speed.** PageSpeed checked; images compressed | PageSpeed Insights on the overview and one notebook page | [ ] | Charts are PNG files saved at 150 dpi; the card screenshot is saved optimized. Not measured: E-051 |
| 5 | **SEO.** Titles, descriptions, Open Graph images; sitemap and robots.txt; Search Console | Read each page's head | [x] Not applicable: 2026-11-15 | Every page is noindex, as the portfolio rules require, and the build checks it. Titles and descriptions are set (one description is out of date: B-012). No sitemap, robots.txt or Search Console of this project's own. See Site-Plan, SEO plan, and E-041 |
| 6 | **Accessibility.** Contrast, alt text, keyboard navigation | Contrast checker in light and dark mode; alt text on every image; Tab through each page and the presentation | [ ] Partly | Every image on the overview has alt text (15, checked 2026-12-18); the presentation viewer works with the keyboard (arrow keys, N). A full WCAG 2.1 AA check is E-052 |
| 7 | **Legal.** Privacy policy, terms and cookie notice; footer names IntelliDec LLC; the owner's name and email appear nowhere | Read the footer and the portfolio's pages | [ ] Portfolio | No data collected and no cookies set (`docs/Security.md`, section 5). The footer and any policy pages belong to the portfolio. The overview's byline and footer and the deck's cover name the owner on purpose, because the portfolio shows the owner's work to employers; no email appears. Waiting on the Desk's answer to E-040. Local paths in two notebook pages: B-011 |
| 8 | **Security.** HTTPS works and HTTP redirects to it; secrets in Coolify only; admin pages protected | Open the site with `http://`; `docs/Security.md` | [x] Partly: 2026-11-15 | The site has been served over HTTPS at https://schirko.com/scott/model-loop-lab/ since the first publish. There are no secrets and no admin pages. Whether `http://` redirects is the portfolio server's setting and wasn't checked here; it is part of E-040 |
| 9 | **Analytics.** Decided, and the privacy policy says exactly that | Ask the owner; read the portfolio's policy | [ ] | None in this project. Whether schirko.com keeps analytics or server logs is E-048 (Owner) |
| 10 | **DNS and email.** Records correct and propagated; the domain's email works | — | [x] Portfolio: 2026-11-15 | schirko.com's DNS belongs to the portfolio project and has worked since the first publish. The project has no email |
| 11 | **Backups.** A backup taken and a restore tested (logged in Disaster-Recovery) | `git log origin/master -1`; Disaster-Recovery, Section 13 | [ ] Partly | Backed up continuously in GitHub and in the owner's local backups. No planned restore test yet: E-050 (Owner) |

## Before each big release

Rerun this list, plus these project checks:

- [ ] The notebooks that changed were run top to bottom, and their "What it means" notes are written from the saved results.
- [ ] `.venv\Scripts\python -m pytest -q` passes in full.
- [ ] The build lists all four real result files and reports every page has the back bar, favicon and noindex tag.
- [ ] Previewed locally (Training Guide, section 4), then checked live after the push.
- [ ] The presentation was rebuilt if any slide's numbers changed, and the overview's sizes match `deck.json` (tested).
- [ ] `docs/Disaster-Recovery.md` lists any new file, and its Section 11 numbers match the notebooks.
- [ ] Only `scott/model-loop-lab` and the card screenshot were committed to the Schirko repo.

## Change history

| Date | Change | How it was checked |
|---|---|---|
| 2026-12-18 | Created and worked through once; open items B-010, B-011, B-012, E-049 to E-054 | Dates from the Development Guide; the overview's alt text, the presentation viewer's keys and the tests named above read in the source |
