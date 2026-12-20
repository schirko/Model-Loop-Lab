# Model Loop Lab: Users Manual

For the people who visit the site: what it does, how to use each part, and what to do when something doesn't work.

*Written 2026-12-18, when the project adopted the IntelliDec Project Documents Standard (version 9), from the live site as it is.*

**Address:** https://schirko.com/scott/model-loop-lab/ (also linked from the portfolio's "Data Science Projects" section).

---

## 1. What the site does

It answers two questions with real experiments on Colorado forest data, explained step by step in plain English:

- **Can AI build better AI?** A small program builds forest-cover models, keeps the best, changes them and tries again. It lifts accuracy from 77% to 87%, and in a fair race against two other ways of searching it is the most reliable.
- **Where does that kind of loop break?** When each generation of models learns only from data the last one made up, accuracy slides to 64% in ten generations and the rarest trees vanish first. Keeping some real data stops it.

Nothing to sign up for, nothing to install, and nothing is collected from visitors.

## 2. Where to start

| You have | Read |
|---|---|
| 2 minutes | The **Overview**: the title, the four numbers, the hero chart and "Key findings" |
| 10 minutes | The Overview, then **Findings explained** (button near the top) |
| 20 minutes | The **presentation** (35 slides with speaker notes) |
| An hour, and you read code | The four **notebooks**, in order |

## 3. Using each part

### The menus

- **The dark bar at the very top** belongs to the portfolio. "Portfolio" goes back to the owner's list of projects, and the links on the right open the Notebooks page, the Milestones page (the project's plan) and the code on GitHub.
- **The tabs under it** move between the project's four pages: Overview, The loop works, Where loops break, Notebooks. The current page is underlined in green.
- On a phone the tabs are one row: swipe sideways to see them all.

### The Overview

- **The "Plan" line** under the byline: how many of the project's milestones are done and what's next. Click it for the full list with dates.
- **Four stat cards:** the baseline, the best model, the race result and the collapse, each with a one-line meaning.
- **Key findings:** one card per finding, each naming the notebook step it comes from.
- **Charts with captions:** the notebooks' own charts. Each caption says what to look at.
- **Words used on this page:** every technical term explained (model, accuracy, held-out plots, overfitting, model collapse and more).
- **The analysis, step by step:** one card per notebook. Click a card to open that notebook as a web page.

### The loop works, and Where loops break

These two pages have interactive charts (Plotly):
- **Hover** (or tap on a phone) over a line or bar to see its exact value.
- **Legend:** click a name to hide or show that line.
- **Zoom:** drag across a chart to zoom in; double-click to zoom back out.
- The table under "Inside a generation" scrolls sideways on narrow screens.

### The notebooks

Each notebook page shows the full analysis exactly as it ran. For every step:
- what we're looking for;
- the code;
- its result;
- how to read it, what it means, and what's next and why.

You can read them without running anything. To run them yourself, use the code on GitHub (`schirko/Model-Loop-Lab`); the README says how.

### Findings explained

Every conclusion in one page: "Start here", a word list, the short version in numbers, then one section per finding with the numbers behind it.

### The presentation

In the Overview's "The story, as a presentation" section:

| Choice | What you get |
|---|---|
| **View the presentation** | Opens the slides in a new tab: move with the on-screen buttons or the arrow keys; the speaker notes show under each slide (press N or the "Hide speaker notes" button to hide them) |
| **PDF** (about 655 KB) | For reading or printing |
| **PowerPoint** (about 455 KB) | Editable, with speaker notes |
| **Web page** (about 7.3 MB) | One file that works offline: save it and open it in any browser |
| **Slide images** (about 5.2 MB) | Every slide as a PNG, zipped |

### Light and dark mode

The site follows your device's light or dark setting.

## 4. When something doesn't work

| What you see | What to do |
|---|---|
| A chart area is blank on The loop works or Where loops break | The charts need a script from cdnjs.cloudflare.com. Reload the page; if a work network, ad blocker or privacy extension blocks that site, allow it or try another browser. The Overview's charts are images and always show |
| Headings look like a plain font | Google Fonts is blocked or slow. The page still works with a standard font |
| A download doesn't start | Right-click the link and choose "Save link as". The offline web page (7.3 MB) can take a moment on a slow connection |
| The presentation's web page shows only text | Open the downloaded file in a browser (Chrome, Edge, Firefox or Safari), not in a text editor |
| A wide table is cut off on a phone | Swipe sideways inside the table, or turn the phone to landscape |
| A page says "Sample data" | It shouldn't anymore: all results are real. Reload; if it stays, please tell the owner through the portfolio |
| A page doesn't load at all | Try https://schirko.com/scott/. If that fails too, the whole portfolio is briefly down; try again later |

## 5. Updating the site's content

The text lives in the code (`site/` and the notebooks), so content changes are a developer task. They are covered in the [Training Guide](Training-Guide.md): sections 2, 4 and 5.
