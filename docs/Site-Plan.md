# Model Loop Lab: Site Plan

What the site contains, how it is organized and how it looks.

*Written after the fact (2026-12-18): records the project as it is, not as it was planned. The site was designed and built on 2026-11-15 (M0) and has been live since then. It was rebuilt in stages as each notebook finished. Its design choices were recorded in the Development Guide at the time; this plan gathers them under the standard's headings.*

**Live at:** https://schirko.com/scott/model-loop-lab/ (inside the owner's portfolio). **Source:** `site/` in this repo, published by `scripts/build_site.py`.

---

## 1. Site map

```
schirko.com/scott/                      Portfolio (owned by the portfolio project)
└── model-loop-lab/                      Overview
    ├── loop/                            The loop works
    ├── collapse/                        Where loops break
    ├── milestones/                      The plan (milestones, filled by the build)
    ├── notebooks/                       The notebooks (list)
    │   ├── 01_data_and_baseline.html    Notebook 01 as a web page
    │   ├── 02_evolution_loop.html       Notebook 02
    │   ├── 03_search_race.html          Notebook 03
    │   └── 04_model_collapse.html       Notebook 04
    ├── docs/FINDINGS.html               Findings explained
    └── presentation/                    The deck: .html (viewer), .pdf, .pptx, slides .zip, cover.png
```

**Navigation:**
- **Portfolio back bar** at the top of every page (from the portfolio's `backbar.css`). It has the "Portfolio" link, the crumb "Model Loop Lab", and links to Notebooks, Milestones (the plan page) and the code on GitHub.
- **Project tabs** under it on the four main pages: the "Model Loop Lab" name (hidden on phones), then Overview · The loop works · Where loops break · Notebooks.
- **Published notebooks and the findings page** have the back bar only. The build adds it (`add_portfolio_chrome()`).
- The presentation's web page opens in a new tab.

## 2. Page plan

| Page | Purpose | Main sections (top to bottom) | Status | Images needed |
|---|---|---|---|---|
| **Overview** (`/`) | The whole story in one page, for a reader with five minutes | Title and lede with buttons; byline; the milestone line ("Plan · 8 of 9 milestones done · Next: …", linking to the plan page); four stat cards; hero chart; The project in plain English; Key findings (one card per finding, with its notebook step); notebook charts with captions; The story, as a presentation (cover, View button, four downloads with sizes); Words used on this page; How it was done (numbered); The analysis, step by step (one card per notebook); More; footer | Live | Notebook chart PNGs from `results/web/images/` and the deck's `cover.png`, all made by the project |
| **The loop works** (`loop/`) | Notebooks 02 and 03: does the loop improve models, and does it beat simpler searches? | Does each generation get better? (chart); Is the loop better than guessing? (race chart); Inside a generation (table) | Live | None: Plotly charts drawn from `evolution.json` and `search_compare.json` |
| **Where loops break** (`collapse/`) | Notebook 04: what happens when models learn only from made-up data | How well do later generations know the real forest?; How little real data is enough?; What is being lost?; Elevation, generation by generation | Live (E-038's real-only result still to be added) | None: Plotly charts drawn from `collapse.json` |
| **The plan** (`milestones/`) | Shows employers the project ran on a written plan (asked for by the portfolio project, 2026-12-20) | Title and lede; the milestone line; a table of each milestone with its status and done date, without item numbers or notes (the build drops anything in [brackets] from `Site-Milestones.md`) | Live once published | None |
| **Notebooks** (`notebooks/`) | Lead to the full reasoning, code and results | In order: one entry per notebook with what it answers | Live | None |
| **Notebook pages** (`notebooks/0N_*.html`) | Each notebook as a web page: code, result, explanation, step by step | Generated from the run notebook by nbconvert (lab layout) | Live (notebook 04 to be republished with E-038's notes) | The notebook's own charts, embedded |
| **Findings explained** (`docs/FINDINGS.html`) | Every conclusion with its numbers, for a reader new to data science | Start here; Words used; The short version; one section per notebook and finding | Live (finding 19 to come with E-038) | None |
| **Presentation** (`presentation/model-loop-lab-story.html`) | The story as 35 slides with speaker notes, offline | Slide viewer with controls and notes | Live | Slides made by the project |

All pages were checked by the tests and by opening them after each publish (Development Guide).

## 3. Brand guide

The site has its own look inside the portfolio. Spruce green was picked for Colorado forest data, and the look is shared with the presentation. It is set in `site/assets/site.css`, which never styles the portfolio's `.sx-` classes.

### Colors

| Name (CSS variable) | Light | Dark | Used for |
|---|---|---|---|
| `--surface` | `#f6f7f4` | `#141916` | Page background |
| `--surface-raised` | `#ffffff` | `#1c231f` | Cards and panels |
| `--ink` | `#18201b` | `#eef1ec` | Main text |
| `--ink-2` | `#4a544d` | `#c1c9c2` | Secondary text, ledes, tabs |
| `--ink-3` | `#6f7a72` | `#93a097` | Small print, axis labels |
| `--rule` | `#d9ded8` | `#303a34` | Lines between sections |
| `--spruce` | `#2e6a4c` | `#7cc39d` | The project's own marks: the active tab, the hero strip, the best model |
| `--spruce-soft` | `#e3eee7` | `#1f3329` | Code and highlight backgrounds |
| `--series-1` | `#2a78d6` | `#3987e5` | Chart series 1 (blue) |
| `--series-2` | `#eb6834` | `#d95926` | Chart series 2 (orange; amber marks a weak spot) |
| `--series-3` | `#1baf7a` | `#199e70` | Chart series 3 (green) |
| `--baseline` | `#8a928c` | `#8f9a92` | The baseline line on charts (gray) |
| `--pending-bg` / `--pending-ink` | `#fff5d6` / `#6b5200` | `#3a2f0c` / `#f3d77c` | The "Sample data" tag (no longer shown: every chart has real data) |

The notebooks' saved charts use the same colors through `SPRUCE`, `GRAY` and `AMBER` in `src/web_results.py`.

### Fonts and headings

- **Newsreader** (serif, weights 500 and 600) for headings and the project name. **Public Sans** (400, 600, 700) for everything else. Both come from Google Fonts, with fallbacks to Georgia and the system sans-serif.
- Heading sizes scale with the screen:
  - `h1` from 2.1 to 3.5 rem;
  - `h2` from 1.55 to 2.1 rem;
  - `h3` 1.2 rem.
- Text lines are capped at 68 characters for easy reading.
- The presentation uses Cambria and Calibri, which come with Windows and Office, so the PowerPoint looks the same everywhere.

### Logo

None. The project name in Newsreader is its mark. The portfolio's favicons are used on every page.

### Icons

None, apart from small file-type labels on the download buttons (PDF, PPTX, HTML, ZIP). Charts and numbers carry the visuals.

### Voice and tone

Plain English for a capable reader who isn't a data scientist. Every term is explained in a word list, each finding is stated as a full sentence, and results are reported honestly, including where the idea fails. Two examples from the site:

> "A plain decision tree gets 77.2% of new plots right."
>
> "A program can improve models on its own; it needs real data to stay honest."

## 4. Mobile behavior

- **Below 720 px:**
  - the project tabs become one row that scrolls sideways;
  - the "Model Loop Lab" name is hidden, since the back bar already names the project;
  - the side padding shrinks.
- **Multi-column grids drop to one column:**
  - the four stat cards below 820 px;
  - the chapter cards, figures, steps and notes below 760 px;
  - the presentation block below 820 px;
  - the download buttons below 560 px.
- **Charts** are drawn at the exact width and height of their box, so they fit any screen (B-002). End-of-line labels are hidden below 520 px wide and the legend names the lines instead (B-003).
- **Light and dark mode** follow the device's setting.
- **Motion:** the hero strip's grow animation is turned off for visitors who ask for reduced motion.
- **Tables** on the project pages (for example "Inside a generation") sit in a box that scrolls sideways (`.mll-table-wrap`). How the wide tables in the published notebooks and the findings page behave on a phone has not been checked; it is part of E-049.

A check on a real phone and tablet is open item E-049 (Pre-Launch item 3).

## 5. SEO plan

**Not applicable, by design.** The portfolio rules require `<meta name="robots" content="noindex, nofollow">` on every page, and the build checks it. Visitors arrive from the portfolio card, a résumé or a direct link, not from search. So there are no target search phrases, no sitemap and no robots.txt of this project's own; the portfolio project decides those for schirko.com. Open item E-041 suggests the standard allow this case.

What is still kept, because it helps readers and link previews:

| Item | Rule here |
|---|---|
| Titles | "Page name - Model Loop Lab" (the overview is "Model Loop Lab") |
| Descriptions | One sentence per page, in `<meta name="description">`, saying what the page shows (one is out of date: B-012) |
| Headings | One `h1` per page; each `h2` is a question the section answers ("Is the loop better than guessing?") |
| Alt text | Every image on the overview has alt text that says what the chart shows (15 images) |
| Open Graph images | None set |

## 6. Images

- **All images are made by the project:** chart PNGs saved by the notebooks (`save_web_chart()`, 150 dpi, white background), the presentation's slides and cover, and the portfolio card screenshot. No outside images or photos are used, so there is no `credits.csv` (see Learning Guide, Credits, and open item E-045).
- **Naming:** lowercase with underscores, named for what the chart shows (`baseline_scores.png`, `collapse_real_share.png`, `collapse_harmful.png`). The published deck files use dashes (`model-loop-lab-story.pdf`). The card screenshot is `model-loop-lab.png` (800 × 450).
- SEO keywords in file names don't apply (noindex).
