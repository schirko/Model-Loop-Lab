// Charts for loop/ (moved out of the page 2026-12-24 so the page needs no inline script).
(async function () {
  let evo, cmp;
  try { evo = await MLL.load("evolution"); MLL.markSample("evolution", evo.sample); await MLL.baseline(evo); }
  catch (e) { MLL.showError(document.getElementById("chart-generations"), e); }
  try { cmp = await MLL.load("search_compare"); MLL.markSample("search_compare", cmp.sample); }
  catch (e) { MLL.showError(document.getElementById("chart-compare"), e); }

  function drawGenerations() {
    if (!evo) return;
    const g = evo.generations.map((d) => d.gen);
    const last = g[g.length - 1];
    const best = evo.generations.map((d) => d.best);
    const med = evo.generations.map((d) => d.median);
    const line = (w, c, dash) => ({ width: w, color: c, dash: dash || "solid" });
    const traces = [
      { x: g, y: best, name: "Best model", mode: "lines+markers", line: line(2, MLL.css("--series-1")), marker: { size: 8, color: MLL.css("--series-1"), line: { width: 2, color: MLL.css("--surface-raised") } }, hovertemplate: "%{y:.1%}" },
      { x: g, y: med, name: "Median model", mode: "lines+markers", line: line(2, MLL.css("--series-2")), marker: { size: 8, color: MLL.css("--series-2"), line: { width: 2, color: MLL.css("--surface-raised") } }, hovertemplate: "%{y:.1%}" },
      { x: [1, last], y: [evo.baseline.score, evo.baseline.score], name: evo.baseline.label, mode: "lines", line: line(2, MLL.css("--baseline"), "dash"), hovertemplate: "%{y:.1%}" },
    ];
    const ink = MLL.css("--ink-2");
    const layout = MLL.layout({
      xaxis: { title: { text: "Generation" }, tickvals: g.filter((n) => n % 2 === 0), range: [0.5, last + 2.6] },
      yaxis: { title: { text: "Accuracy on held-out plots" }, tickformat: ".0%" },
      showlegend: true,
      annotations: [
        // Best and median end within a point of each other on the real run, so the legend names them instead of end labels.
        { x: last, y: evo.baseline.score, text: "Starting model", xanchor: "left", xshift: 10, showarrow: false, font: { color: ink } },
      ],
    });
    MLL.draw("chart-generations", traces, layout);
    const gain = best[best.length - 1] - evo.baseline.score;
    document.getElementById("cap-generations").textContent =
      "Accuracy on held-out plots, generations 1 to " + last + ". The best model ends " +
      (gain * 100).toFixed(1) + " points above the starting decision tree.";
  }

  function drawCompare() {
    if (!cmp) return;
    const t = cmp.evolution.map((_, i) => i + 1);
    const series = [
      ["Evolution loop", cmp.evolution, "--series-1"],
      ["Optuna", cmp.optuna, "--series-2"],
      ["Random guessing", cmp.random, "--series-3"],
    ];
    // Random guessing is drawn first and wider: it shares its first ten models with the loop, so where the two match both stay visible.
    const traces = series.reverse().map(([name, y, v]) => ({ x: t, y: y, name: name, mode: "lines", line: { width: name === "Random guessing" ? 5 : 2, color: MLL.css(v), shape: "hv" }, hovertemplate: "%{y:.1%}" }));
    const layout = MLL.layout({
      xaxis: { title: { text: "Models tried" }, range: [0, t.length + 4] },
      yaxis: { title: { text: "Best accuracy so far" }, tickformat: ".0%" },
      legend: { traceorder: "reversed" },
    });
    MLL.draw("chart-compare", traces, layout);
    const runs = cmp.seeds ? cmp.seeds.length : 1;
    document.getElementById("cap-compare").textContent =
      "Best accuracy found so far, after each model tried" +
      (runs > 1 ? ": the middle (median) of " + runs + " runs per method, each run with a different random seed. " : ". ") +
      "All three methods get the same budget of " + cmp.trials + " models.";
  }

  function fillTable(n) {
    if (!evo) return;
    const gen = evo.generations.find((d) => d.gen === n) || evo.generations[evo.generations.length - 1];
    document.getElementById("gen-out").textContent = gen.gen;
    document.getElementById("gen-table").innerHTML = gen.top.map((m, i) =>
      "<tr><td>" + (i + 1) + "</td><td>" + m.model + "</td><td class=num>" + m.params.n_estimators +
      "</td><td class=num>" + m.params.max_depth + "</td><td class=num>" + m.params.min_samples_leaf +
      "</td><td class=num>" + (m.params.max_features == null ? "—" : m.params.max_features) +
      "</td><td class=num>" + MLL.pct(m.score) + "</td></tr>").join("");
  }

  const pick = document.getElementById("gen-pick");
  if (evo) { pick.max = evo.generations.length; pick.value = evo.generations.length; }
  pick.addEventListener("input", () => fillTable(Number(pick.value)));

  drawGenerations(); drawCompare(); fillTable(Number(pick.value));
  MLL.onTheme(() => { drawGenerations(); drawCompare(); });
})();
