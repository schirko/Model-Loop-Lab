// Charts for collapse/ (moved out of the page 2026-12-24 so the page needs no inline script).
(async function () {
  let col;
  try { col = await MLL.load("collapse"); MLL.markSample("collapse", col.sample); }
  catch (e) { ["chart-accuracy", "chart-diversity", "chart-elevation"].forEach((id) => MLL.showError(document.getElementById(id), e)); return; }

  const G = col.generations;
  const gens = G.map((d) => d.gen);
  const last = gens[gens.length - 1];

  function single(id, y, name, yTitle, fmt, endText) {
    const c = MLL.css("--series-1");
    MLL.draw(id, [{
      x: gens, y: y, name: name, mode: "lines+markers",
      line: { width: 2, color: c },
      marker: { size: 8, color: c, line: { width: 2, color: MLL.css("--surface-raised") } },
      hovertemplate: "Generation %{x}: %{y:" + fmt + "}<extra></extra>",
    }], MLL.layout({
      hovermode: "closest", showlegend: false,
      xaxis: { title: { text: "Generation" }, tickvals: gens, range: [-0.5, last + 1.6] },
      yaxis: { title: { text: yTitle }, tickformat: fmt.replace(".1", ".0"), rangemode: "tozero" },
      annotations: [{ x: last, y: y[y.length - 1], text: endText, xanchor: "left", xshift: 10, showarrow: false, font: { color: MLL.css("--ink-2") } }],
    }));
  }

  function drawAccuracy() {
    const y = G.map((d) => d.real_test_accuracy);
    single("chart-accuracy", y, "Accuracy", "Accuracy on real plots", ".1%", MLL.pct(y[y.length - 1]));
    if (G[0].with_real_accuracy !== undefined) {
      const y2 = G.map((d) => d.with_real_accuracy), c2 = MLL.css("--series-3");
      const el = document.getElementById("chart-accuracy");
      Plotly.addTraces(el, [{
        x: gens, y: y2, name: "Half real data kept", mode: "lines+markers",
        line: { width: 2, color: c2, dash: "dot" },
        marker: { size: 7, color: c2, line: { width: 2, color: MLL.css("--surface-raised") } },
        hovertemplate: "Half real, generation %{x}: %{y:.1%}<extra></extra>",
      }]);
      Plotly.restyle(el, { name: "Made-up data only" }, [0]);
      Plotly.relayout(el, { showlegend: true, legend: { orientation: "h", x: 0, y: 1.12 },
        "annotations[1]": { x: last, y: y2[y2.length - 1], text: MLL.pct(y2[y2.length - 1]), xanchor: "left", xshift: 10, showarrow: false, font: { color: MLL.css("--ink-2") } } });
    }
    document.getElementById("cap-accuracy").textContent =
      "Accuracy on real held-out plots, by generation. It goes from " + MLL.pct(y[0]) + " at generation 0 to " +
      MLL.pct(y[y.length - 1]) + " at generation " + last + " when only made-up data is used" +
      (G[0].with_real_accuracy !== undefined ? ", and to " + MLL.pct(G[G.length - 1].with_real_accuracy) + " when half the plots are real." : ".");
  }
  function drawDiversity() {
    const y = G.map((d) => d.diversity);
    single("chart-diversity", y, "Variety", "Variety left", ".1%", MLL.pct(y[y.length - 1], 0));
  }
  function drawElevation(n) {
    const real = G[0], pick = G.find((d) => d.gen === n) || G[G.length - 1];
    document.getElementById("col-out").textContent = pick.gen;
    const x = real.elevation_hist.bins.map((b) => b + 50);
    const bar = (d, name, v) => ({
      x: x, y: d.elevation_hist.counts, name: name, type: "bar",
      marker: { color: MLL.css(v), line: { width: 0 } },
      hovertemplate: "%{x} m: %{y} plots<extra>" + name + "</extra>",
    });
    MLL.draw("chart-elevation",
      [bar(real, "Real data", "--series-1"), bar(pick, "Generation " + pick.gen, "--series-2")],
      MLL.layout({
        barmode: "group", bargap: 0.18, bargroupgap: 0.08, hovermode: "closest",
        xaxis: { title: { text: "Elevation (meters)" } },
        yaxis: { title: { text: "Plots" } },
      }));
  }

  const pick = document.getElementById("col-pick");
  pick.max = last; pick.value = last;
  pick.addEventListener("input", () => drawElevation(Number(pick.value)));

  function drawShares() {
    const runs = col.real_share_runs;
    if (!runs || !runs.length) return;
    document.getElementById("share-section").hidden = false;
    const green = MLL.css("--spruce"), none = MLL.css("--series-1");
    const top = Math.max(...runs.map((r) => r.share)) || 1;
    const traces = runs.map((r) => ({
      x: gens, y: r.accuracy, name: Math.round(r.share * 100) + "% real",
      mode: "lines+markers", opacity: r.share === 0 ? 1 : 0.35 + 0.65 * (r.share / top),
      line: { width: r.share === 0 || r.share === 0.5 ? 2.5 : 1.8, color: r.share === 0 ? none : green },
      marker: { size: 6 },
      hovertemplate: Math.round(r.share * 100) + "% real, generation %{x}: %{y:.1%}<extra></extra>",
    }));
    MLL.draw("chart-share", traces, MLL.layout({
      hovermode: "closest", showlegend: true, legend: { orientation: "h", x: 0, y: 1.14 },
      xaxis: { title: { text: "Generation" }, tickvals: gens, range: [-0.5, last + 0.5] },
      yaxis: { title: { text: "Accuracy on real plots" }, tickformat: ".0%" },
    }));
  }
  drawAccuracy(); drawDiversity(); drawElevation(last); drawShares();
  MLL.onTheme(() => { drawAccuracy(); drawDiversity(); drawElevation(Number(pick.value)); drawShares(); });
})();
