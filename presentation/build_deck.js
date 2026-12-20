// Builds presentation/out/model-loop-lab-story.pptx, the Model Loop Lab deck.
//
// The slide-by-slide plan is docs/PRESENTATION_PLAN.md. This file turns it into a
// PowerPoint with native text, native charts and full speaker notes. Every number
// below comes from a notebook step named on its slide; slides 13 on read the saved
// results in results/web/ (JSON and PNG charts) so they always match the notebooks.
//
// Run:  npm ci (once, in presentation/), then node presentation/build_deck.js,
//       then .venv\Scripts\python presentation/make_formats.py. See docs/Disaster-Recovery.md, Section 8.

const path = require("path");
const pptxgen = require("pptxgenjs");

const OUT = path.join(__dirname, "out", "model-loop-lab-story.pptx");
const ASSETS = path.join(__dirname, "assets");

const THEME = {
  name: "Model Loop Lab",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "18201B", lt1: "FFFFFF", dk2: "1C2B23", lt2: "EEF3EF",
    accent1: "2E6A4C", accent2: "C98A1B", accent3: "8A928C",
    accent4: "7CC39D", accent5: "4A544D", accent6: "D9DED8",
    hlink: "2E6A4C", folHlink: "4A544D",
  },
};
// Hex copies for the options that only take hex (chart grid lines, chart colors).
const HEX = { spruce: "2E6A4C", amber: "C98A1B", gray: "8A928C", rule: "D9DED8", ink2: "4A544D", mint: "7CC39D" };

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.title = "Can AI build better AI?";
pres.author = "Scott Schirkofsky";
pres.subject = "Model Loop Lab: the whole story";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "DARK",
  background: { color: C.text2 },
  objects: [],
  slideNumber: { x: 9.0, y: 5.2, w: 0.6, h: 0.3, color: C.accent4, fontSize: 10, align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "label", type: "body", x: 0.5, y: 0.28, w: 9.0, h: 0.3, fontSize: 10, bold: true, color: C.accent1, charSpacing: 1, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.58, w: 9.0, h: 0.85, fontSize: 24, bold: true, color: C.text1, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.6, h: 0.3, color: C.accent3, fontSize: 10, align: "right" },
});

let n = 0;
function content(section, label, title) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(label, { placeholder: "label" });
  s.addText(title, { placeholder: "title" });
  n += 1;
  return s;
}
function source(s, text) {
  s.addText(text, { x: 0.5, y: 5.17, w: 8.3, h: 0.3, fontSize: 10, color: C.accent3, margin: 0, isTextBox: true, objectName: "Source" });
}
// Big-number callouts stacked in a column on the right of a chart.
function callouts(s, items, x = 6.55, y = 1.6, w = 2.95) {
  const gap = 0.12;
  const h = (3.4 - gap * (items.length - 1)) / items.length;
  items.forEach(([big, caption], i) => {
    const yy = y + i * (h + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: yy, w, h, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `Callout ${i + 1} card` });
    s.addText(big, { x: x + 0.18, y: yy + 0.1, w: w - 0.36, h: 0.5, fontFace: THEME.headFontFace, fontSize: 24, bold: true, color: C.accent1, margin: 0, isTextBox: true, objectName: `Callout ${i + 1} number` });
    s.addText(caption, { x: x + 0.18, y: yy + 0.6, w: w - 0.36, h: h - 0.7, fontSize: 11, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: `Callout ${i + 1} caption` });
  });
}
const chartText = { catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", titleFontFace: "+mn-lt",
  catAxisLabelColor: HEX.ink2, valAxisLabelColor: HEX.ink2, dataLabelColor: "18201B", catAxisLabelFontSize: 11, valAxisLabelFontSize: 10, dataLabelFontSize: 11 };

// ---------- 1. Title ----------
pres.addSection({ title: "Opening" });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Opening" }); n += 1;
  // the generation idea as a faint rising row of bars (a visual hint, not data)
  for (let i = 0; i < 20; i++) {
    const h = 0.35 + i * 0.05;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5 + i * 0.45, y: 5.35 - h, w: 0.36, h, fill: { color: C.accent1, transparency: 35 }, line: { color: C.accent1, transparency: 35 }, objectName: `Motif bar ${i + 1}` });
  }
  s.addText("A DATA STORY · MACHINE LEARNING ON COLORADO FOREST DATA", { x: 0.5, y: 0.55, w: 9, h: 0.3, fontSize: 11, bold: true, color: C.accent4, charSpacing: 1, margin: 0, isTextBox: true });
  s.addText("Can AI build better AI?", { x: 0.5, y: 0.95, w: 9, h: 1.0, fontFace: THEME.headFontFace, fontSize: 44, bold: true, color: C.background1, margin: 0, isTextBox: true });
  s.addText("A program that builds, tests and improves its own models, how far it gets, and where the idea breaks.", { x: 0.5, y: 2.0, w: 7.2, h: 0.8, fontSize: 16, color: C.background2, margin: 0, isTextBox: true });
  s.addText("Scott Schirkofsky · four notebooks, two loops · schirko.com/scott/model-loop-lab", { x: 0.5, y: 2.95, w: 9, h: 0.35, fontSize: 12, color: C.accent4, margin: 0, isTextBox: true });
  s.addNotes("You've probably heard that AI is now helping to build the next generation of AI. I wanted to see what that actually looks like, so I built a small version of it myself, on real data: forest plots in Colorado. I'll walk through four notebooks: the data and a fair test, a loop that improves models, a race against other ways of searching, and a loop that makes models worse.");
}

// ---------- 2. The hook ----------
{
  const s = content("Opening", "THE QUESTION", "New AI is increasingly built with help from older AI. Does that make it better, or worse?");
  const loops = [
    { x: 0.5, color: C.accent1, head: "Loop 1: improve", sub: "Checked against real data every round", steps: ["Build models", "Test on real plots", "Keep the best", "Repeat"] },
    { x: 5.1, color: C.accent2, head: "Loop 2: copy a copy", sub: "Never looks at real data again", steps: ["Learn the data", "Make up new data", "Learn from that", "Repeat"] },
  ];
  loops.forEach((L, k) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: L.x, y: 1.65, w: 4.4, h: 3.25, rectRadius: 0.1, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `Loop ${k + 1} card` });
    s.addText(L.head, { x: L.x + 0.25, y: 1.8, w: 3.9, h: 0.4, fontFace: THEME.headFontFace, fontSize: 18, bold: true, color: L.color, margin: 0, isTextBox: true });
    s.addText(L.sub, { x: L.x + 0.25, y: 2.2, w: 3.9, h: 0.3, fontSize: 12, color: C.accent5, margin: 0, isTextBox: true });
    L.steps.forEach((t, i) => {
      const yy = 2.65 + i * 0.52;
      s.addShape(pres.shapes.OVAL, { x: L.x + 0.25, y: yy, w: 0.36, h: 0.36, fill: { color: L.color }, line: { color: L.color }, objectName: `Loop ${k + 1} step ${i + 1} badge` });
      s.addText(String(i + 1), { x: L.x + 0.25, y: yy, w: 0.36, h: 0.36, fontSize: 12, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
      s.addText(t, { x: L.x + 0.75, y: yy, w: 3.3, h: 0.36, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
    });
  });
  s.addNotes("There are two very different loops hiding in that idea. In the first, a program keeps trying new models and keeps whichever scores best on real data. In the second, a model learns from data that an earlier model made up. The first should improve things. The second sounds harmless, but it isn't. This project builds both and measures them.");
}

// ---------- 3. Words ----------
{
  const s = content("Opening", "WORDS USED", "Nine words you'll hear, in plain English");
  const rows = [
    ["Model", "Rules learned from data that turn a plot's map measurements into a guess of which trees grow there"],
    ["Decision tree", "A model that asks a chain of yes/no questions until it reaches an answer"],
    ["Accuracy", "The share of plots the model labels correctly"],
    ["Held-out plots", "5,000 plots never shown to a model while it learns; every score comes from these"],
    ["Baseline", "The score of a plain model with no tuning: the number to beat"],
    ["Overfitting", "Memorizing the training plots instead of learning patterns that carry over"],
    ["Generation", "One round of the loop: build several models, score them, keep the best"],
    ["Synthetic data", "Made-up data produced by a model, meant to look like the real thing"],
    ["Model collapse", "Models trained only on earlier models' made-up data losing touch with reality"],
  ];
  const t = rows.map(([a, b], i) => [
    { text: a, options: { bold: true, color: HEX.spruce, fill: { color: i % 2 ? "FFFFFF" : "EEF3EF" } } },
    { text: b, options: { fill: { color: i % 2 ? "FFFFFF" : "EEF3EF" } } },
  ]);
  s.addTable(t, { x: 0.5, y: 1.5, w: 9.0, colW: [1.9, 7.1], fontSize: 12, color: "18201B", rowH: 0.36, margin: [2, 6, 2, 6], border: { type: "none" }, objectName: "Word list" });
  s.addNotes("I'll use these nine words throughout. If you remember only two, make them held-out plots and overfitting. Every honest score in this talk comes from plots the model never saw, and overfitting is the problem the loop ends up attacking.");
}

// ---------- 4. The plan ----------
{
  const s = content("Opening", "HOW THE PROJECT IS ORGANIZED", "Four notebooks, each answering one question");
  const nbs = [
    ["01", "Data and baseline", "What does the data look like, and how good is a plain model?", "Finished", true],
    ["02", "The evolution loop", "Can a program find better models on its own?", "Finished", true],
    ["03", "The search race", "Is the loop better than standard tools, or than guessing?", "Finished", true],
    ["04", "Model collapse", "What happens when models learn only from other models?", "Finished", true],
  ];
  nbs.forEach(([num, name, q, status, done], i) => {
    const x = 0.5 + i * 2.3;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: 2.1, h: 3.3, rectRadius: 0.1, fill: { color: done ? C.accent1 : C.background2 }, line: { color: done ? C.accent1 : C.background2 }, objectName: `Notebook ${num} card` });
    s.addText(num, { x: x + 0.2, y: 1.75, w: 1.7, h: 0.6, fontFace: THEME.headFontFace, fontSize: 30, bold: true, color: done ? C.background1 : C.accent1, margin: 0, isTextBox: true });
    s.addText(name, { x: x + 0.2, y: 2.4, w: 1.7, h: 0.6, fontSize: 15, bold: true, color: done ? C.background1 : C.text1, valign: "top", margin: 0, isTextBox: true });
    s.addText(q, { x: x + 0.2, y: 3.05, w: 1.7, h: 1.2, fontSize: 12, color: done ? C.background2 : C.accent5, valign: "top", margin: 0, isTextBox: true });
    s.addText(status, { x: x + 0.2, y: 4.4, w: 1.7, h: 0.3, fontSize: 11, bold: true, color: done ? C.accent4 : C.accent3, margin: 0, isTextBox: true });
  });
  s.addNotes("Everything I'll show comes from four Jupyter notebooks, and every step in them shows the code, its result and a plain-language reading. All four are finished, and the talk follows them in order. The label at the top of each slide tells you which notebook and which step we're on.");
}

// ---------- 5. Notebook 01 opener ----------
pres.addSection({ title: "Notebook 01: Data and baseline" });
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Notebook 01: Data and baseline" }); n += 1;
  ["01", "02", "03", "04"].forEach((num, i) => {
    const on = i === 0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5 + i * 0.75, y: 0.5, w: 0.65, h: 0.32, rectRadius: 0.05, fill: { color: on ? C.accent1 : C.text2 }, line: { color: on ? C.accent4 : C.accent3 }, objectName: `Progress ${num}` });
    s.addText(num, { x: 0.5 + i * 0.75, y: 0.5, w: 0.65, h: 0.32, fontSize: 11, bold: true, color: on ? C.background1 : C.accent3, align: "center", valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("NOTEBOOK 01 OF 4", { x: 0.5, y: 1.05, w: 4.3, h: 0.3, fontSize: 11, bold: true, color: C.accent4, charSpacing: 1, margin: 0, isTextBox: true });
  s.addText("What does the data look like, and how good is a plain model?", { x: 0.5, y: 1.4, w: 4.2, h: 2.0, fontFace: THEME.headFontFace, fontSize: 28, bold: true, color: C.background1, valign: "top", margin: 0, isTextBox: true });
  const steps = ["Setup", "Load the full dataset", "Take a 20,000-plot sample", "Split into training and held-out plots", "Score guessing and a plain tree",
    "Check that scoring is repeatable", "Record the baseline", "Results by cover type", "What gets confused with what", "Save the baseline for the website"];
  s.addText(steps.map((t, i) => ({ text: `Step ${i + 1}   ${t}`, options: { breakLine: i < steps.length - 1 } })),
    { x: 5.2, y: 1.05, w: 4.3, h: 3.9, fontSize: 14, color: C.background2, paraSpaceAfter: 6, valign: "top", margin: 0, isTextBox: true, objectName: "Notebook 01 steps" });
  s.addNotes("Notebook 01 sets up everything the later notebooks depend on: the data, a fair way to test, and the number every later model has to beat. It has ten steps, and the next seven slides walk through them.");
}

// ---------- 6. The data (Steps 1-2) ----------
{
  const s = content("Notebook 01: Data and baseline", "NOTEBOOK 01 · STEPS 1–2", "581,012 plots of Colorado forest, described by map measurements alone");
  const labels = ["Cottonwood/willow", "Aspen", "Douglas-fir", "Krummholz", "Ponderosa pine", "Spruce/fir", "Lodgepole pine"];
  const vals = [0.47, 1.63, 2.99, 3.53, 6.15, 36.46, 48.76];
  s.addChart(pres.charts.BAR, [{ name: "Share of plots", labels, values: vals }], {
    x: 0.4, y: 1.5, w: 5.9, h: 3.6, barDir: "bar", chartColors: [HEX.spruce], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"',
    valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, barGapWidthPct: 45,
    showTitle: true, title: "Share of all plots, by cover type", titleFontSize: 12, titleColor: HEX.ink2, ...chartText, objectName: "Cover type shares chart",
  });
  callouts(s, [
    ["581,012", "30 × 30 m plots in the Roosevelt National Forest"],
    ["54", "map features per plot: elevation, slope, distance to water and roads, soil type and more"],
    ["85%", "of plots are just two cover types: Lodgepole pine and Spruce/fir"],
  ]);
  source(s, "Forest Covertype data, U.S. Forest Service and Colorado State University, via UCI; notebook 01, Step 2.");
  s.addNotes("The data is a classic. Every plot is a square of forest about the size of a few tennis courts, described only by what you'd find on a map: no photos, no field visits. The job is to say which of seven tree covers grows there. Notice how lopsided it is. Two cover types make up 85% of the forest, and Cottonwood/willow is under half a percent. That will matter.");
}

// ---------- 7. A fair test (Steps 3-4) ----------
{
  const s = content("Notebook 01: Data and baseline", "NOTEBOOK 01 · STEPS 3–4", "Every model is scored on the same 5,000 plots it never saw while learning");
  // 20,000-plot bar split 75 / 25
  s.addText("20,000 plots, drawn so every cover type keeps its exact share", { x: 0.5, y: 1.6, w: 5.8, h: 0.35, fontSize: 13, bold: true, color: C.text1, margin: 0, isTextBox: true });
  s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y: 2.05, w: 4.35, h: 1.1, fill: { color: C.accent6 }, line: { color: C.accent6 }, objectName: "Training block" });
  s.addShape(pres.shapes.RECTANGLE, { x: 4.9, y: 2.05, w: 1.4, h: 1.1, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "Held-out block" });
  s.addText([{ text: "15,000", options: { fontSize: 22, bold: true, breakLine: true } }, { text: "training plots", options: { fontSize: 12 } }], { x: 0.5, y: 2.05, w: 4.35, h: 1.1, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true });
  s.addText([{ text: "5,000", options: { fontSize: 22, bold: true, breakLine: true } }, { text: "held out", options: { fontSize: 12 } }], { x: 4.9, y: 2.05, w: 1.4, h: 1.1, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
  s.addText("Models learn only from the gray plots. Every score in this project comes from the green ones, the same 5,000 for every model, so a better score means a better model, not a luckier split.",
    { x: 0.5, y: 3.35, w: 5.8, h: 1.2, fontSize: 13, color: C.accent5, valign: "top", margin: 0, isTextBox: true });
  callouts(s, [
    ["20,000", "plots sampled so each model trains in seconds"],
    ["0.47%", "Cottonwood/willow's share in the forest and in the sample: the rare types are kept"],
    ["0", "plots in both the training and held-out sets"],
  ]);
  source(s, "Notebook 01, Steps 3–4; src/evaluate.py.");
  s.addNotes("To run a loop that trains hundreds of models, I needed a smaller sample. I took 20,000 plots, drawn so every cover type keeps its exact share, rare ones included. Then I held back 5,000 that no model ever learns from. Every score in this talk comes from those same 5,000 plots, so the comparisons are fair.");
}

// ---------- 8. Guessing vs a plain tree (Steps 5-6) ----------
{
  const s = content("Notebook 01: Data and baseline", "NOTEBOOK 01 · STEPS 5–6", "Map measurements alone get a plain tree to 77%. Guessing gets 49%");
  s.addChart(pres.charts.BAR, [{ name: "Accuracy on held-out plots", labels: ["Always guess Lodgepole pine", "Plain decision tree"], values: [48.8, 77.2] }], {
    x: 0.4, y: 1.5, w: 5.9, h: 3.6, barDir: "col", chartColors: [HEX.gray, HEX.spruce], invertedColors: [HEX.gray, HEX.spruce], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"',
    valAxisMinVal: 0, valAxisMaxVal: 100, valAxisLabelFormatCode: '0"%"', valGridLine: { color: HEX.rule, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false, barGapWidthPct: 70,
    showTitle: true, title: "Accuracy on the 5,000 held-out plots", titleFontSize: 12, titleColor: HEX.ink2, ...chartText, objectName: "Guess versus tree chart",
  });
  callouts(s, [
    ["48.8%", "always guessing the most common type, Lodgepole pine"],
    ["77.2%", "a decision tree with every setting left at its default"],
    ["28 points", "how much the map features tell us about which trees grow where"],
  ]);
  source(s, "Notebook 01, Step 5. Step 6 confirms the same model scores identically every time.");
  s.addNotes("Here's the floor. If you always guess the most common tree, you're right about half the time. A plain decision tree, which actually reads elevation, soil and so on, gets 77%. So the data really does carry information. I also checked that scoring the same model twice gives exactly the same number, because the loop will depend on that.");
}

// ---------- 9. The baseline (Step 7) ----------
{
  const s = content("Notebook 01: Data and baseline", "NOTEBOOK 01 · STEP 7", "The plain tree scores 77.2% on new plots, but 100% on the plots it learned from");
  s.addChart(pres.charts.BAR, [{ name: "Accuracy", labels: ["Its own training plots", "Held-out plots (the baseline)"], values: [100, 77.2] }], {
    x: 0.4, y: 1.5, w: 5.9, h: 3.6, barDir: "col", chartColors: [HEX.amber, HEX.spruce], invertedColors: [HEX.amber, HEX.spruce], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0.0"%"',
    valAxisMinVal: 0, valAxisMaxVal: 110, valAxisMajorUnit: 20, valAxisLabelFormatCode: '0"%"', valGridLine: { color: HEX.rule, size: 0.5 }, catGridLine: { style: "none" }, showLegend: false, barGapWidthPct: 70,
    showTitle: true, title: "The same tree, scored two ways", titleFontSize: 12, titleColor: HEX.ink2, ...chartText, objectName: "Overfitting chart",
  });
  callouts(s, [
    ["77.2%", "the baseline: right on 3,859 of 5,000 plots it never saw"],
    ["23 points", "the gap between training and new plots: overfitting"],
    ["2,341", "final answers in a tree 33 questions deep, about one for every six training plots"],
  ]);
  source(s, "Notebook 01, Step 7.");
  s.addNotes("This is the number every later model has to beat: 77.2%. But look at the other bar. On the plots it learned from, the tree is perfect. It kept asking questions until every training plot was sorted, which took 33 levels and over two thousand final answers, many of them for a single unusual plot. That's overfitting: it memorized instead of learning. The gap between these two bars is exactly what the loop in notebook 02 can work on.");
}

// ---------- 10. Results by cover type (Step 8) ----------
{
  const s = content("Notebook 01: Data and baseline", "NOTEBOOK 01 · STEP 8", "The tree handles the common trees well and struggles with Aspen and Douglas-fir");
  const labels = ["Aspen", "Douglas-fir", "Cottonwood/willow", "Spruce/fir", "Krummholz", "Ponderosa pine", "Lodgepole pine"];
  const vals = [43.9, 52.3, 65.2, 76.6, 76.8, 77.6, 80.3];
  s.addChart(pres.charts.BAR, [{ name: "Recall", labels, values: vals }], {
    x: 0.4, y: 1.5, w: 5.9, h: 3.6, barDir: "bar", chartColors: [HEX.amber, HEX.amber, HEX.amber, HEX.spruce, HEX.spruce, HEX.spruce, HEX.spruce],
    invertedColors: [HEX.amber, HEX.amber, HEX.amber, HEX.spruce, HEX.spruce, HEX.spruce, HEX.spruce],
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0"%"', valAxisMinVal: 0, valAxisMaxVal: 100, valAxisHidden: true,
    valGridLine: { style: "none" }, catGridLine: { style: "none" }, showLegend: false, barGapWidthPct: 45,
    showTitle: true, title: "Share of each cover type's plots the tree found (recall)", titleFontSize: 12, titleColor: HEX.ink2, ...chartText, objectName: "Recall by cover type chart",
  });
  callouts(s, [
    ["80%", "of Lodgepole pine found, the most common tree"],
    ["44%", "of Aspen found: fewer than half"],
    ["77%", "of Krummholz found, though it's rare: rarity alone isn't the problem"],
  ]);
  source(s, "Notebook 01, Step 8. Amber: more than 5 points below the overall 77.2%. Cottonwood/willow has only 23 held-out plots, so its rate is rough.");
  s.addNotes("Breaking the score down by tree type, the common ones sit near 80%. Aspen is the weak spot: the tree finds fewer than half of the real Aspen plots. But rarity isn't the whole story. Krummholz is rare too, and the tree finds it just fine. The next slide shows why.");
}

// ---------- 11. Confusion (Step 9) ----------
{
  const s = content("Notebook 01: Data and baseline", "NOTEBOOK 01 · STEP 9", "The mistakes are between neighbors: trees that grow at the same elevations");
  s.addImage({ path: path.join(ASSETS, "confusion.png"), x: 0.6, y: 1.5, w: 3.62, h: 3.5, altText: "Seven by seven grid of the share of each real cover type given each answer. The darkest squares off the diagonal are Spruce/fir and Lodgepole pine confused with each other, and Aspen called Lodgepole pine.", objectName: "Confusion chart" });
  callouts(s, [
    ["21% / 16%", "Spruce/fir called Lodgepole pine, and the reverse: the two biggest types swap places"],
    ["44%", "of Aspen called Lodgepole pine; Aspen grows mixed into lodgepole stands"],
    ["1", "look-alike for Krummholz (Spruce/fir, just below it on the mountain), so it does well"],
  ], 4.65, 1.6, 4.85);
  source(s, "Notebook 01, Step 9. Read across a row: for the plots that really are that type, the share given each answer.");
  s.addNotes("Read each row as the real tree and each column as the model's answer. The dark diagonal is right answers. The mistakes cluster in neighbor pairs. Spruce/fir and Lodgepole pine swap with each other, and because those two are 85% of the forest, that pair causes most of the errors. Aspen gets called Lodgepole pine as often as it gets called Aspen. Krummholz, the stunted trees at treeline, has only one neighbor to be confused with, so it does well. If a better model can separate Spruce/fir from Lodgepole pine even a little, the overall score jumps.");
}

// ---------- 12. What notebook 01 sets up (Step 10) ----------
{
  const s = content("Notebook 01: Data and baseline", "NOTEBOOK 01 · STEP 10", "The target for the loop: beat 77.2% by ending the memorizing and telling neighbors apart");
  const rows = [
    ["77.2%", "Number to beat", "The plain tree's accuracy on the 5,000 held-out plots."],
    ["100% vs 77.2%", "Weakness 1: it memorizes", "Settings that limit how deep a tree grows, or models that average many trees, can fix this."],
    ["21% / 44%", "Weakness 2: it confuses neighbors", "Spruce/fir with Lodgepole pine, and Aspen with Lodgepole pine."],
  ];
  rows.forEach(([big, head, text], i) => {
    const y = 1.6 + i * 1.12;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y, w: 9.0, h: 0.98, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `Brief row ${i + 1}` });
    s.addText(big, { x: 0.7, y, w: 2.6, h: 0.98, fontFace: THEME.headFontFace, fontSize: 22, bold: true, color: C.accent1, valign: "middle", margin: 0, isTextBox: true });
    s.addText([{ text: head, options: { bold: true, fontSize: 15, breakLine: true } }, { text, options: { fontSize: 12, color: HEX.ink2 } }], { x: 3.4, y, w: 5.9, h: 0.98, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  source(s, "Notebook 01, Step 10 saves the baseline to results/web/baseline.json, which the website reads.");
  s.addNotes("Notebook 01 ends by saving the baseline where the website can read it, so the site and the notebook can never disagree. And it hands notebook 02 a clear brief: beat 77.2%, and the two ways to do it are to stop memorizing and to tell the neighbors apart.");
}

// ---------- Results the later slides read (written by notebooks 02 to 04) ----------
const fs = require("fs");
const WEB = path.join(__dirname, "..", "results", "web");
const IMAGES = path.join(WEB, "images");
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(WEB, name), "utf8"));
const EVO = readJson("evolution.json");
const RACE = readJson("search_compare.json");
const COL = readJson("collapse.json");
const BASE = readJson("baseline.json").score;              // 0.7718
const pct = (v, d = 1) => `${(v * 100).toFixed(d)}%`;
const LINE_BLUE = "2A78D6", LINE_ORANGE = "EB6834", LINE_GREEN = "1BAF7A";   // the site's race colors

function opener(section, num, question, steps, notes) {
  pres.addSection({ title: section });
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: section }); n += 1;
  ["01", "02", "03", "04"].forEach((k, i) => {
    const on = k === num;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5 + i * 0.75, y: 0.5, w: 0.65, h: 0.32, rectRadius: 0.05, fill: { color: on ? C.accent1 : C.text2 }, line: { color: on ? C.accent4 : C.accent3 }, objectName: `Progress ${k}` });
    s.addText(k, { x: 0.5 + i * 0.75, y: 0.5, w: 0.65, h: 0.32, fontSize: 11, bold: true, color: on ? C.background1 : C.accent3, align: "center", valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText(`NOTEBOOK ${num} OF 4`, { x: 0.5, y: 1.05, w: 4.3, h: 0.3, fontSize: 11, bold: true, color: C.accent4, charSpacing: 1, margin: 0, isTextBox: true });
  s.addText(question, { x: 0.5, y: 1.4, w: 4.2, h: 2.0, fontFace: THEME.headFontFace, fontSize: 28, bold: true, color: C.background1, valign: "top", margin: 0, isTextBox: true });
  s.addText(steps.map((t, i) => ({ text: `Step ${i + 1}   ${t}`, options: { breakLine: i < steps.length - 1 } })),
    { x: 5.2, y: 1.05, w: 4.3, h: 3.9, fontSize: 14, color: C.background2, paraSpaceAfter: 6, valign: "top", margin: 0, isTextBox: true, objectName: `Notebook ${num} steps` });
  s.addNotes(notes);
}

// A four-step loop drawn as cards with arrows, with the repeat count underneath.
function loopDiagram(s, steps, repeat, color) {
  steps.forEach(([head, text], i) => {
    const x = 0.5 + i * 1.55;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.6, w: 1.35, h: 2.35, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `Loop step ${i + 1} card` });
    s.addShape(pres.shapes.OVAL, { x: x + 0.12, y: 1.72, w: 0.4, h: 0.4, fill: { color }, line: { color }, objectName: `Loop step ${i + 1} badge` });
    s.addText(String(i + 1), { x: x + 0.12, y: 1.72, w: 0.4, h: 0.4, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
    s.addText(head, { x: x + 0.12, y: 2.2, w: 1.15, h: 0.35, fontSize: 14, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(text, { x: x + 0.12, y: 2.58, w: 1.15, h: 1.3, fontSize: 11, color: C.accent5, valign: "top", margin: 0, isTextBox: true });
    if (i < steps.length - 1) {
      s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 1.37, y: 2.65, w: 0.16, h: 0.25, fill: { color: C.accent3 }, line: { color: C.accent3 }, objectName: `Loop arrow ${i + 1}` });
    }
  });
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 4.12, w: 5.95, h: 0.55, rectRadius: 0.08, fill: { color }, line: { color }, objectName: "Repeat bar" });
  s.addText(repeat, { x: 0.5, y: 4.12, w: 5.95, h: 0.55, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
}

function image(s, file, w, alt, name) {
  const [pw, ph] = [w, w / IMG_RATIO[file]];
  s.addImage({ path: path.join(IMAGES, file), x: 0.4, y: 1.5 + Math.max(0, (3.6 - ph) / 2), w: pw, h: ph, altText: alt, objectName: name });
}
const IMG_RATIO = { "generation_1.png": 1099 / 617, "winning_settings.png": 1142 / 501, "race_finals.png": 1181 / 643, "collapse_elevation.png": 1073 / 571 };

const lineBase = { x: 0.4, y: 1.5, w: 5.9, h: 3.6, lineSize: 2, lineDataSymbolSize: 5, valGridLine: { color: HEX.rule, size: 0.5 }, catGridLine: { style: "none" },
  showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: HEX.ink2, ...chartText };

// ---------- 13. Notebook 02 opener ----------
opener("Notebook 02: The evolution loop", "02", "Can a program find better models on its own?",
  ["Setup", "The five settings the loop can change", "How a child model is made", "Generation 1: ten random models", "Run 20 generations",
    "Best and median, generation by generation", "Save the results for the website", "Which settings won?", "Did the winner fix the weak cover types?", "Does the winner still memorize?"],
  "Notebook 02 is the heart of the project: a loop that designs models, tests them and improves them with no person choosing the settings. It has ten steps; the next seven slides walk through them.");

// ---------- 14. How the loop works ----------
{
  const s = content("Notebook 02: The evolution loop", "NOTEBOOK 02 · STEPS 2–3", "Build ten models, keep the best three, change them a little, repeat");
  loopDiagram(s, [["Build", "Ten models with different settings"], ["Score", "Accuracy on the 5,000 held-out plots"], ["Keep", "The best three survive unchanged"], ["Change", "Seven children: one setting moved one step"]],
    "Repeat for 20 generations", C.accent1);
  callouts(s, [
    ["10", "models in every generation"],
    ["3", "survivors, the parents of the next generation"],
    ["143", "models at most in 20 generations; survivors and repeats are never retrained"],
  ]);
  source(s, "Notebook 02, Steps 2–3; src/evolve.py.");
  s.addNotes("This is evolution in miniature. Each round, ten models compete. The best three survive and become the parents of the next round. Each child is a copy of a parent with one setting nudged one step, like a small mutation. Nobody chooses the settings. The only thing steering the loop is the score on real held-out plots.");
}

// ---------- 15. The five settings ----------
{
  const s = content("Notebook 02: The evolution loop", "NOTEBOOK 02 · STEP 2", "The loop tunes five settings, including which kind of model to use");
  const rows = [
    ["Model type", "Decision tree, random forest or extra trees", "Forests average many trees, smoothing out what any one tree memorizes"],
    ["Number of trees", "25 to 300", "More trees: steadier votes, slower to train"],
    ["Depth limit", "6 to 40, or none", "How many questions in a row a tree may ask"],
    ["Leaf size", "1 to 12 plots", "The fewest plots behind a final answer; small leaves can memorize"],
    ["Feature share", "Square root of 54, or 30% to 100%", "How many features each question may choose from"],
  ];
  const head = ["Setting", "Choices", "What it controls"].map((t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.spruce } } }));
  const body = rows.map((r, i) => r.map((t, j) => ({ text: t, options: { bold: j === 0, color: j === 0 ? HEX.spruce : "18201B", fill: { color: i % 2 ? "FFFFFF" : "EEF3EF" } } })));
  s.addTable([head, ...body], { x: 0.5, y: 1.55, w: 9.0, colW: [1.7, 2.9, 4.4], fontSize: 12, rowH: 0.5, margin: [3, 6, 3, 6], border: { type: "none" }, objectName: "Settings table" });
  s.addText("5,670 combinations in all: too many to try one by one, which is the point of a loop.", { x: 0.5, y: 4.65, w: 9.0, h: 0.35, fontSize: 13, italic: true, color: C.accent5, margin: 0, isTextBox: true });
  source(s, "Notebook 02, Step 2; src/evolve.py (SEARCH_SPACE).");
  s.addNotes("These are the dials the loop can turn. Two of them, the depth limit and the leaf size, directly control memorizing: they stop a tree from building a final answer for a single plot. The model type matters too: a forest averages many trees, which smooths out the quirks any single tree memorizes. Five thousand six hundred and seventy combinations is far too many to try by hand.");
}

// ---------- 16. Generation 1 ----------
{
  const g1 = EVO.generations[0];
  const s = content("Notebook 02: The evolution loop", "NOTEBOOK 02 · STEP 4", `Ten random models already include one at ${pct(g1.best)}, 10 points above the baseline`);
  image(s, "generation_1.png", 5.9, "Dot chart of generation 1's ten random models against the 77.2% baseline. Three are above it, the best at 87.2%; the rest spread down to 69%.", "Generation 1 chart");
  callouts(s, [
    [pct(g1.best), "the best of ten random models: an extra-trees forest"],
    [pct(g1.median), "the middle model, below the plain tree"],
    ["3 of 10", "random models beat the 77.2% baseline"],
  ]);
  source(s, "Notebook 02, Step 4. Generation 1 is drawn at random from the five settings.");
  s.addNotes(`The loop starts from ten random models. Most are worse than the plain tree, and the middle one scores ${pct(g1.median)}. But one random draw already hits ${pct(g1.best)}, ten points above the baseline. Keep that number in mind, because it turns out to be the most important thing on this slide.`);
}

// ---------- 17. Twenty generations ----------
{
  const gens = EVO.generations;
  const s = content("Notebook 02: The evolution loop", "NOTEBOOK 02 · STEPS 5–6", "The loop reached 87.3% by generation 3, then found nothing better for 17 generations");
  s.addChart(pres.charts.LINE, [
    { name: "Best model", labels: gens.map((g) => String(g.gen)), values: gens.map((g) => +(g.best * 100).toFixed(2)) },
    { name: "Middle (median) model", labels: gens.map((g) => String(g.gen)), values: gens.map((g) => +(g.median * 100).toFixed(2)) },
    { name: "Baseline", labels: gens.map((g) => String(g.gen)), values: gens.map(() => +(BASE * 100).toFixed(2)) },
  ], { ...lineBase, chartColors: [HEX.spruce, HEX.gray, HEX.amber], lineDataSymbol: "none",
    valAxisMinVal: 70, valAxisMaxVal: 90, valAxisMajorUnit: 5, valAxisLabelFormatCode: '0"%"', catAxisTitle: "Generation", showCatAxisTitle: true, catAxisTitleFontSize: 10, catAxisTitleColor: HEX.ink2,
    showTitle: true, title: "Accuracy on held-out plots, by generation", titleFontSize: 12, titleColor: HEX.ink2, objectName: "Generations chart" });
  callouts(s, [
    [pct(gens[gens.length - 1].best, 2), "best model after 20 generations, 10.1 points above the plain tree"],
    ["+0.06 pts", "all the loop added after generation 1's lucky draw"],
    [`${EVO.models_trained} of 143`, "models trained: the loop kept proposing settings it had already scored"],
  ]);
  source(s, "Notebook 02, Steps 5–6; results/web/evolution.json. Also on the site's \"The loop works\" page.");
  s.addNotes("Here are all 20 generations. The best model climbs only from 87.20 to 87.26 percent, in generation 3, and then stays flat. The middle of the population catches up by generation 4: by then nearly every model is a deep extra-trees forest, so changing one setting keeps landing on settings already tried. Only 38 models were ever trained. Honest reading: the loop found a good answer and confirmed it, but nearly all of the gain was already in the first random generation.");
}

// ---------- 18. Inside the winning model ----------
{
  const s = content("Notebook 02: The evolution loop", "NOTEBOOK 02 · STEP 8", "Forests won: deep extra trees, averaged 300 at a time");
  image(s, "winning_settings.png", 5.9, "Dot chart of all 37 distinct models, by type. Extra trees cluster around 87%; random forests spread from 71% to 85%; decision trees sit at or below the 77.2% baseline.", "Winning settings chart");
  callouts(s, [
    ["Extra trees", "300 trees, depth limit 40, leaf size 1, all features: the winner"],
    ["87.0%", "middle score of the 19 extra-trees models the loop tried"],
    ["0", "single decision trees that beat the 77.2% baseline"],
  ]);
  source(s, "Notebook 02, Step 8. 38 models trained, 37 distinct (two decision trees differed only in tree count).");
  s.addNotes("Which settings won? Every one of the 26 models that beat the baseline was a forest, and extra trees clustered at the top. The winner uses the same 'ask many questions' settings that made the plain tree memorize: deep trees, tiny leaves. The difference is that it averages 300 such trees, each built a little differently, so their individual quirks cancel out.");
}

// ---------- 19. Did it fix the weaknesses? ----------
{
  const s = content("Notebook 02: The evolution loop", "NOTEBOOK 02 · STEPS 9–10", "The winner fixed most mistakes on common trees; the rare ones still lag");
  const labels = ["Cottonwood/willow", "Aspen", "Douglas-fir", "Krummholz", "Spruce/fir", "Lodgepole pine", "Ponderosa pine"];
  s.addChart(pres.charts.BAR, [
    { name: "Plain tree", labels, values: [65.2, 43.9, 52.3, 76.8, 76.6, 80.3, 77.6] },
    { name: "Loop's winner", labels, values: [47.8, 51.2, 78.5, 80.8, 83.3, 92.1, 92.9] },
  ], { x: 0.4, y: 1.5, w: 5.9, h: 3.6, barDir: "bar", barGrouping: "clustered", chartColors: [HEX.gray, HEX.spruce], showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: '0"%"', dataLabelFontSize: 9,
    valAxisMinVal: 0, valAxisMaxVal: 100, valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, barGapWidthPct: 40,
    showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: HEX.ink2,
    showTitle: true, title: "Share of each cover type's held-out plots found (recall)", titleFontSize: 12, titleColor: HEX.ink2, ...chartText, dataLabelFontSize: 9, objectName: "Recall plain versus winner chart" });
  callouts(s, [
    ["1,141 → 637", "wrong answers out of 5,000: 44% fewer mistakes"],
    ["22.8 → 12.7", "points between training and held-out scores; still 100% on its own plots"],
    ["51%", "of Aspen found (was 44%); Cottonwood/willow fell from 15 of 23 plots to 11"],
  ]);
  source(s, "Notebook 02, Steps 9–10. The loop was steered only by overall accuracy, which the two common types dominate.");
  s.addNotes("Did it answer notebook 01's brief? Partly. Mistakes fell by 44 percent, Douglas-fir jumped from 52 to 79 percent, and the big Spruce/fir and Lodgepole mix-up shrank. The gap between training and new plots halved, though the winner still memorizes every training plot. But Aspen only reached 51 percent and Cottonwood/willow got worse. That's not a bug: the loop optimizes exactly what it's scored on, overall accuracy, and 85 percent of the plots are the two common trees.");
}

// ---------- 20. Notebook 03 opener ----------
opener("Notebook 03: The search race", "03", "Is the loop better than the alternatives?",
  ["Setup", "The rules of the race", "Run the race", "Who found the best model?", "How the best score grew", "How many models to match notebook 02?", "Save the race for the website"],
  "An improving loop is only interesting if it beats simpler ways of searching. After notebook 02's surprise, that random models found most of the gain, the question is sharper: is the loop worth having at all? Notebook 03 puts it in a race.");

// ---------- 21. Rules of the race ----------
{
  const s = content("Notebook 03: The search race", "NOTEBOOK 03 · STEP 2", "Three searchers, the same 50-model budget, five runs each");
  const lanes = [
    [LINE_GREEN, "Random guessing", "Draws settings at random. No memory, no learning: the control."],
    [LINE_BLUE, "Evolution loop", "Notebook 02's loop: keep the best three, change them a little."],
    [LINE_ORANGE, "Optuna", "A widely used tuning library that learns from each score which settings look promising."],
  ];
  lanes.forEach(([color, head, text], i) => {
    const y = 1.6 + i * 1.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y, w: 5.95, h: 0.92, rectRadius: 0.08, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `Lane ${i + 1}` });
    s.addShape(pres.shapes.RECTANGLE, { x: 0.5, y, w: 0.12, h: 0.92, fill: { color }, line: { color }, objectName: `Lane ${i + 1} color` });
    s.addText([{ text: head, options: { bold: true, fontSize: 15, breakLine: true } }, { text, options: { fontSize: 12, color: HEX.ink2 } }], { x: 0.8, y, w: 5.5, h: 0.92, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  callouts(s, [
    ["50", "distinct models per run; asking again for settings already tried is free"],
    ["5", "runs per searcher, each with a different random seed, so luck shows up as spread"],
    ["10", "first models shared by random guessing and the loop: after that, any gap is the loop's doing"],
  ]);
  source(s, "Notebook 03, Step 2; src/race.py. Every model is scored on the same 5,000 held-out plots.");
  s.addNotes("Each searcher gets exactly 50 models and is scored on the same 5,000 plots. Each runs five times with different random seeds, because notebook 02 showed how much one lucky draw can matter. Random guessing is the control: if the loop can't beat it, the loop isn't learning anything. And because random guessing and the loop start from the same ten random models, any difference after model ten is down to the loop's keep-and-change step.");
}

// ---------- 22. The race ----------
{
  const k = RACE.trials, labels = Array.from({ length: k }, (_, i) => String(i + 1));
  const s = content("Notebook 03: The search race", "NOTEBOOK 03 · STEP 5", "Random guessing got lucky early and stalled; the loop kept climbing");
  s.addChart(pres.charts.LINE, [
    { name: "Random guessing", labels, values: RACE.random.map((v) => +(v * 100).toFixed(2)) },
    { name: "Evolution loop", labels, values: RACE.evolution.map((v) => +(v * 100).toFixed(2)) },
    { name: "Optuna", labels, values: RACE.optuna.map((v) => +(v * 100).toFixed(2)) },
  ], { ...lineBase, chartColors: [LINE_GREEN, LINE_BLUE, LINE_ORANGE], lineDataSymbol: "none", lineSize: 2.25,
    valAxisMinVal: 72, valAxisMaxVal: 88, valAxisMajorUnit: 4, valAxisLabelFormatCode: '0"%"', catAxisLabelFrequency: 10, catAxisTitle: "Models tried", showCatAxisTitle: true, catAxisTitleFontSize: 10, catAxisTitleColor: HEX.ink2,
    showTitle: true, title: "Best score so far, middle of five runs", titleFontSize: 12, titleColor: HEX.ink2, objectName: "Race chart" });
  callouts(s, [
    [pct(RACE.evolution[k - 1], 2), "the loop's middle run after 50 models: highest"],
    [pct(RACE.optuna[k - 1], 2), "Optuna's: slow start, strong finish"],
    [pct(RACE.random[k - 1], 2), "random guessing's: ahead at 20 models, never better after"],
  ]);
  source(s, "Notebook 03, Step 5; results/web/search_compare.json. Also on the site's \"The loop works\" page.");
  s.addNotes("This chart follows the middle run of each searcher, model by model. Up to model ten the blue and green lines are the same line: the loop and random guessing start from the same ten random models. Random guessing then gets a lucky draw around model 17 and leads at 20, but never improves after that. The loop passes it by model 30 and keeps climbing, because it refines a good region instead of searching blind. Optuna spends its first ten models exploring at random by design, then climbs steadily to finish just behind the loop.");
}

// ---------- 23. What the race shows ----------
{
  const s = content("Notebook 03: The search race", "NOTEBOOK 03 · STEPS 4 & 6", "The loop was the most reliable searcher, but no searcher beat 87.26%");
  image(s, "race_finals.png", 5.9, "Dot chart of each run's final best score. The loop's five runs sit between 86.9% and 87.3%, Optuna's between 86.4% and 87.2%, random guessing's between 84.8% and 87.2%.", "Race finals chart");
  callouts(s, [
    ["86.94–87.26%", "the loop's five runs: the tightest and highest spread"],
    ["84.78–87.20%", "random guessing's runs: good results are luck"],
    ["1 of 15", "runs matched 87.26%: notebook 02's own run. It is near the ceiling"],
  ]);
  source(s, "Notebook 03, Steps 4 and 6. Every run beat the 77.2% baseline by at least 7.6 points.");
  s.addNotes("Final scores, one dot per run. The loop's worst run beat random guessing's typical run, so the loop is the dependable choice. Against Optuna the gap is too small to call with five runs each: about eight plots out of five thousand. And no run of any searcher beat 87.26 percent, so that looks like the ceiling of these five settings. The honest conclusion: the loop is worth having, but modestly. How a program searches matters much less than searching at all: every searcher gained about ten points over the plain tree.");
}

// ---------- 24. Notebook 04 opener ----------
opener("Notebook 04: Model collapse", "04", "What happens when models learn only from other models?",
  ["Setup", "What does a generator make up?", "The collapse loop: ten generations", "The same loop, keeping half real data", "Accuracy, generation by generation", "What happens to the data", "Which cover types fade first?", "Save the results for the website"],
  "Now the second loop from the start of the talk, the one that sounds harmless: models learning from data that earlier models made up.");

// ---------- 25. The copy-of-a-copy loop ----------
{
  const s = content("Notebook 04: Model collapse", "NOTEBOOK 04 · THE LOOP", "Each generation learns only from data the previous generation made up");
  loopDiagram(s, [["Learn", "A generator learns the shape of the last generation's plots"], ["Make up", "It writes 15,000 new plots"], ["Test", "The loop's winner trains on them, scored on real plots"], ["Hand off", "The made-up plots go to the next generator"]],
    "Repeat for 10 generations: a copy of a copy", C.accent2);
  callouts(s, [
    ["0", "real plots seen after generation 0"],
    ["5,000", "real held-out plots that score every generation, as in every notebook"],
    ["½", "real plots in a second run, kept in every generation for comparison"],
  ]);
  source(s, "Notebook 04, Steps 2–4; src/collapse.py. The generator is a Gaussian mixture, one per cover type.");
  s.addNotes("Generation 0 learns from the real forest. Every generation after that never sees a real plot again; it learns only from what the one before it made up. It's a photocopy of a photocopy. Each round I train notebook 02's winning model on the made-up plots and test it on real ones. A second run keeps half real plots in every generation, to see whether that prevents the damage.");
}

// ---------- 26. Accuracy drains away ----------
{
  const G = COL.generations, labels = G.map((g) => String(g.gen));
  const s = content("Notebook 04: Model collapse", "NOTEBOOK 04 · STEPS 3–5", `Learning only from made-up data, accuracy fell from ${pct(G[0].real_test_accuracy)} to ${pct(G[G.length - 1].real_test_accuracy)}`);
  s.addChart(pres.charts.LINE, [
    { name: "Made-up data only", labels, values: G.map((g) => +(g.real_test_accuracy * 100).toFixed(2)) },
    { name: "Half real data kept", labels, values: G.map((g) => +(g.with_real_accuracy * 100).toFixed(2)) },
    { name: "Baseline", labels, values: G.map(() => +(BASE * 100).toFixed(2)) },
  ], { ...lineBase, chartColors: [HEX.amber, HEX.spruce, HEX.gray], lineDataSymbol: "circle",
    valAxisMinVal: 60, valAxisMaxVal: 90, valAxisMajorUnit: 10, valAxisLabelFormatCode: '0"%"', catAxisTitle: "Generation (0 = real plots)", showCatAxisTitle: true, catAxisTitleFontSize: 10, catAxisTitleColor: HEX.ink2,
    showTitle: true, title: "Accuracy on real held-out plots", titleFontSize: 12, titleColor: HEX.ink2, objectName: "Collapse accuracy chart" });
  callouts(s, [
    [`−${((G[0].real_test_accuracy - G[1].real_test_accuracy) * 100).toFixed(1)} pts`, "lost on the very first copy, below the plain tree"],
    [pct(G[G.length - 1].real_test_accuracy), "after ten generations of copies"],
    [pct(G[G.length - 1].with_real_accuracy), "after ten generations with half real data: the slide stopped"],
  ]);
  source(s, "Notebook 04, Steps 3–5; results/web/collapse.json. Also on the site's \"Where loops break\" page.");
  s.addNotes("The first copy did most of the damage: 15.6 points gone at once, and already below the plain decision tree on real data. Every later copy lost a little more, down to 64 percent. The green line is the same loop with half of every generation's plots real. It drops about six points, because half its data is made up, and then holds flat for all ten generations. Real data stopped the slide.");
}

// ---------- 26b. How little real data is enough? (E-037) ----------
if (COL.real_share_runs) {
  const G = COL.generations, labels = G.map((g) => String(g.gen));
  const runs = COL.real_share_runs;
  const shade = { 0: HEX.amber, 0.1: "A8CBB6", 0.25: "6FA58A", 0.5: HEX.spruce, 0.75: "173F2C" };
  const at10 = (share) => runs.find((r) => r.share === share).accuracy[10];
  const s = content("Notebook 04: Model collapse", "NOTEBOOK 04 · STEP 8", "A quarter real data stopped the slide, but more real data was always better");
  s.addChart(pres.charts.LINE, runs.map((r) => ({ name: `${Math.round(r.share * 100)}% real`, labels, values: r.accuracy.map((v) => +(v * 100).toFixed(2)) })),
    { ...lineBase, chartColors: runs.map((r) => shade[r.share] || HEX.gray), lineDataSymbol: "circle", lineDataSymbolSize: 4,
      valAxisMinVal: 60, valAxisMaxVal: 90, valAxisMajorUnit: 10, valAxisLabelFormatCode: '0"%"', catAxisTitle: "Generation (0 = real plots)", showCatAxisTitle: true, catAxisTitleFontSize: 10, catAxisTitleColor: HEX.ink2,
      showTitle: true, title: "Accuracy on real plots, by share of real data kept", titleFontSize: 12, titleColor: HEX.ink2, objectName: "Real share chart" });
  callouts(s, [
    ["25%", `real data was enough to hold accuracy flat (${pct(at10(0.25))} at generation 10)`],
    [pct(at10(0.1)), "with only 10% real: the slide slows but doesn't stop"],
    [`−${((G[0].real_test_accuracy - at10(0.75)) * 100).toFixed(1)} pts`, "even at 75% real: every made-up plot dilutes what the model knows"],
  ]);
  source(s, "Notebook 04, Step 8 (enhancement E-037); results/web/collapse.json.");
  s.addNotes("The obvious follow-up: how little real data is enough? I reran the loop keeping 10, 25 and 75 percent real plots in every generation. From a quarter upward, the slide stopped: after the first copy the lines are flat. With a tenth it still slid. But look at where each line sits: every share paid a price up front, in proportion to how much was made up. Even three-quarters real data cost two and a half points. And a quarter real data only matches the plain decision tree, so all the loop's gains are gone. More real data was better all the way up.");
}

// ---------- 27. The damage was invisible ----------
{
  const G = COL.generations, div = G.map((g) => g.diversity);
  const s = content("Notebook 04: Model collapse", "NOTEBOOK 04 · STEP 6", "The made-up data still looked as varied as the real data. The damage was hidden");
  image(s, "collapse_elevation.png", 5.9, "Elevation histograms of the training plots at generations 0, 1, 5 and 10. All four cover the same range with a similar shape.", "Elevation by generation chart");
  callouts(s, [
    [`${Math.floor(Math.min(...div) * 100)}–${Math.round(Math.max(...div) * 100)}%`, "of the real data's variety, every generation, feature by feature"],
    ["−128 m", "a made-up distance to water: impossible, yet the averages looked right"],
    ["−22.9 pts", "of accuracy lost while that simple check saw nothing wrong"],
  ]);
  source(s, "Notebook 04, Steps 2 and 6. Diversity: each measured feature's spread as a share of the real data's, averaged.");
  s.addNotes("I expected the classic sign of model collapse: copies drifting toward the average and losing the unusual plots. It didn't happen. Each feature kept its spread; elevation looks much the same in generation 10 as in the real data. What was lost is how the features go together, which soil types occur at which elevations for Aspen, for example. A check that looks at one feature at a time sees nothing wrong. Only testing on real data revealed the damage. That's the quiet way loops break.");
}

// ---------- 28. Which trees vanish ----------
{
  const s = content("Notebook 04: Model collapse", "NOTEBOOK 04 · STEP 7", "The rarest cover types faded first");
  const labels = ["Cottonwood/willow", "Aspen", "Douglas-fir", "Spruce/fir", "Lodgepole pine", "Krummholz", "Ponderosa pine"];
  s.addChart(pres.charts.BAR, [
    { name: "Generation 0 (real)", labels, values: [47.8, 51.2, 78.5, 83.3, 92.1, 80.8, 92.9] },
    { name: "Generation 10, made-up only", labels, values: [8.7, 25.6, 43.6, 60.9, 67.5, 76.8, 77.3] },
    { name: "Generation 10, half real", labels, values: [43.5, 34.1, 51.7, 78.2, 86.5, 74.6, 87.7] },
  ], { x: 0.4, y: 1.5, w: 5.9, h: 3.6, barDir: "bar", barGrouping: "clustered", chartColors: [HEX.gray, HEX.amber, HEX.spruce], showValue: false,
    valAxisMinVal: 0, valAxisMaxVal: 100, valAxisLabelFormatCode: '0"%"', valGridLine: { color: HEX.rule, size: 0.5 }, catGridLine: { style: "none" }, barGapWidthPct: 35,
    showLegend: true, legendPos: "b", legendFontSize: 10, legendFontFace: "+mn-lt", legendColor: HEX.ink2,
    showTitle: true, title: "Share of each cover type's real held-out plots found", titleFontSize: 12, titleColor: HEX.ink2, ...chartText, objectName: "Collapse recall chart" });
  callouts(s, [
    ["47.8% → 8.7%", "Cottonwood/willow: from 11 of its 23 plots found to 2"],
    ["51% → 26%", "Aspen, already the weakest type, halved"],
    ["81% → 77%", "Krummholz barely moved: its high-elevation pattern survives copying"],
  ]);
  source(s, "Notebook 04, Step 7. Cottonwood/willow has only 23 held-out plots, Aspen 82.");
  s.addNotes("Which trees vanish? The rare ones, first and furthest. Cottonwood/willow went from 11 of its 23 plots found to just 2. Aspen halved. The common types lost about a quarter of their plots. Krummholz held up, probably because a single simple pattern, very high elevation, defines it. Even with half real data, Aspen and Douglas-fir stayed well down: rare cases suffer first, whatever the mix.");
}

// ---------- 29. The verdict ----------
pres.addSection({ title: "Closing" });
{
  const s = content("Closing", "THE VERDICT", "AI can build better AI, as long as every step is checked against real data");
  const head = ["Loop", "Checked against", "Result"].map((t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: HEX.spruce } } }));
  const rows = [
    ["Evolution loop (notebooks 02–03)", "Real held-out plots, every generation", "77.2% → 87.3%: +10.1 points, and the most reliable search"],
    ["Copy-of-a-copy loop (notebook 04)", "Nothing real after generation 0", `87.3% → ${pct(COL.generations[COL.generations.length - 1].real_test_accuracy)}: −22.9 points, rare trees first`],
    ["Copy loop keeping real data", "A quarter or more real plots, every generation", `Held flat: about 77% with a quarter real, ${pct(COL.generations[COL.generations.length - 1].with_real_accuracy)} with half`],
  ];
  const body = rows.map((r, i) => r.map((t, j) => ({ text: t, options: { bold: j === 0, fill: { color: i % 2 ? "FFFFFF" : "EEF3EF" }, color: "18201B" } })));
  s.addTable([head, ...body], { x: 0.5, y: 1.6, w: 9.0, colW: [2.8, 2.8, 3.4], fontSize: 13, rowH: 0.62, margin: [4, 8, 4, 8], border: { type: "none" }, objectName: "Verdict table" });
  s.addText("Search beat no search by 10 points; how the search was done changed the result by under 1. The data the loop learns from mattered most.", { x: 0.5, y: 4.35, w: 9.0, h: 0.6, fontSize: 14, italic: true, color: C.accent5, margin: 0, isTextBox: true });
  source(s, "Notebooks 02–04.");
  s.addNotes("Both loops are 'AI building AI'. The difference is what keeps them honest. The first is scored against the real forest every round, and it improves by ten points. The second stops looking at reality, and it degrades by twenty-three, with the rare cases disappearing first, while a simple check of its data says all is well. Keep half real data in the loop and the slide stops. That's the lesson: improvement loops work when they're anchored to real data, and fall apart when they feed on themselves.");
}

// ---------- 30. What I'd do next ----------
{
  const s = pres.addSlide({ masterName: "DARK", sectionTitle: "Closing" }); n += 1;
  s.addText("WHAT'S NEXT", { x: 0.5, y: 0.55, w: 9, h: 0.3, fontSize: 11, bold: true, color: C.accent4, charSpacing: 1, margin: 0, isTextBox: true });
  s.addText("Three ways to take this further", { x: 0.5, y: 0.9, w: 9, h: 0.9, fontFace: THEME.headFontFace, fontSize: 28, bold: true, color: C.background1, valign: "top", margin: 0, isTextBox: true });
  const cards = [
    ["Harmful, or just useless?", "A quarter real data stops the slide. Next: train on those real plots alone, to see whether the made-up ones hurt or simply add nothing."],
    ["Score what matters", "The loop ignored rare trees because overall accuracy ignores them. Score it on the average across cover types instead."],
    ["A live demo", "A button on the site that runs five more generations while you watch."],
  ];
  cards.forEach(([head, text], i) => {
    const x = 0.5 + i * 3.05;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: 2.85, h: 2.85, rectRadius: 0.1, fill: { color: C.text2 }, line: { color: C.accent1, width: 1.5 }, objectName: `Next card ${i + 1}` });
    s.addText(head, { x: x + 0.22, y: 2.1, w: 2.4, h: 0.75, fontSize: 16, bold: true, color: C.accent4, valign: "top", margin: 0, isTextBox: true });
    s.addText(text, { x: x + 0.22, y: 2.9, w: 2.4, h: 1.8, fontSize: 12, color: C.background2, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("Notebooks, findings and code: schirko.com/scott/model-loop-lab · github.com/schirko/Model-Loop-Lab", { x: 0.5, y: 5.05, w: 8.4, h: 0.3, fontSize: 11, color: C.accent3, margin: 0, isTextBox: true });
  s.addNotes("I've already answered how little real data is enough: about a quarter stops the slide. The next question is whether the made-up plots actively hurt, or just add nothing: train on the real plots alone and compare. Second, the loop only cares about what it's scored on, so scoring it on the average across cover types would make it care about Aspen. And third, a live demo on the website. Thank you; I'm happy to take questions.");
}

// ---------- Appendix ----------
pres.addSection({ title: "Appendix" });
function appendix(label, title, items, notes) {
  const s = content("Appendix", label, title);
  s.addText(items.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < items.length - 1 } })),
    { x: 0.5, y: 1.6, w: 9.0, h: 3.4, fontSize: 15, color: C.text1, paraSpaceAfter: 10, valign: "top", margin: 0, isTextBox: true, objectName: "Appendix points" });
  s.addNotes(notes);
}
appendix("APPENDIX A1 · DATA AND METHOD", "Free public data, fixed seeds, every score from the same held-out plots", [
  "Forest Covertype (U.S. Forest Service and Colorado State University, via UCI): 581,012 plots, 54 map features, 7 cover types.",
  "A 20,000-plot stratified sample: 15,000 for training, 5,000 held out. Every score in the project is on those 5,000 plots.",
  "Seed 42 for every random step (plus seeds 1 to 4 in the race), so every result repeats exactly.",
  "Python 3.14, pandas, scikit-learn, Optuna, matplotlib; Jupyter notebooks run top to bottom.",
], "For questions about method: public data, one fixed held-out set, and fixed random seeds so anyone can rerun it and get the same numbers.");
appendix("APPENDIX A2 · HONESTY CHECKS", "Built so the results can be trusted, and re-run", [
  "Every score is on plots the model never saw; scoring was checked for repeatability (notebook 01, Step 6).",
  "The race repeats each method five times, so a lucky run can't decide the result.",
  "More than 80 automated tests run on every change, including checks that the website quotes the saved results.",
  "The website reads results straight from files the notebooks write, so the site and the notebooks can't disagree.",
], "Every number on the site and in this deck comes from a saved notebook output, and tests check that they match.");
appendix("APPENDIX A3 · LIMITS", "What this project does not show", [
  "One dataset from one forest, and one family of models (trees and forests) with five settings.",
  "Accuracy as the single score: rare cover types count for little in it, which shaped what the loop learned.",
  "Five runs per searcher: enough to see the loop's reliability, too few to separate it clearly from Optuna.",
  "The collapse generator is simple (Gaussian mixtures), not a large language model: it shows the mechanism, not the size of the effect in real AI systems.",
], "Be clear about the limits: small, honest versions of the real thing, built to show the mechanism.");
appendix("APPENDIX A4 · LINKS", "Everything is online", [
  "Project site, with every notebook as a web page: schirko.com/scott/model-loop-lab",
  "Findings, explained in plain English: schirko.com/scott/model-loop-lab/docs/FINDINGS.html",
  "Code, tests and the full development log: github.com/schirko/Model-Loop-Lab",
], "Everything shown today is online, including the notebooks with every step's code and output.");

// ---------- Write ----------
(async () => {
  const { applyTheme } = require("./theme.js");
  require("fs").mkdirSync(path.dirname(OUT), { recursive: true });
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log(`Wrote ${OUT} (${n} slides)`);
})();
