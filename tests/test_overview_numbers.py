"""BR-15 (E-069): every number the overview types out is worked out again here from the saved
results, then looked for on the page. If a notebook is re-run and a result moves, this test
names the number on the overview that has gone stale.

Numbers the saved results don't hold yet (the majority-class guess and the plain tree's
per-type scores from notebook 01) are pinned once notebook 01 saves them (E-068)."""

import html
import json
import re
from pathlib import Path

import pandas as pd
import pytest

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "results" / "web"
SAVED = [
    WEB / "baseline.json",
    WEB / "evolution.json",
    WEB / "search_compare.json",
    WEB / "collapse.json",
    ROOT / "results" / "evolution_log.csv",
    ROOT / "results" / "collapse_log.csv",
]

# The cover types' column numbers in collapse_log.csv (the dataset's own 1-7 codes).
COTTONWOOD, ASPEN, DOUGLAS_FIR = 4, 5, 6
# Small counts the page spells out.
WORDS = dict(enumerate(["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]))


def pct(x, places=1):
    """A share as the page writes it: 0.8726 -> '87.3%' (places=1) or '87.26%' (places=2)."""
    return f"{x * 100:.{places}f}%"


def points(x):
    """A difference in accuracy, in percentage points, to one decimal: 0.1564 -> '15.6'."""
    return f"{x * 100:.1f}"


@pytest.fixture(scope="module")
def page():
    """The overview's readable text: tags, scripts and extra spaces removed."""
    raw = (ROOT / "site" / "index.html").read_text(encoding="utf-8")
    raw = re.sub(r"<(script|style)\b[\s\S]*?</\1>", " ", raw)
    text = html.unescape(re.sub(r"<[^>]+>", " ", raw))
    return re.sub(r"\s+", " ", text)


@pytest.fixture(scope="module")
def saved():
    missing = [p.name for p in SAVED if not p.exists()]
    if missing:
        pytest.skip(f"notebooks have not saved {', '.join(missing)} yet")
    return {
        "baseline": json.loads((WEB / "baseline.json").read_text(encoding="utf-8")),
        "evolution": json.loads((WEB / "evolution.json").read_text(encoding="utf-8")),
        "race": json.loads((WEB / "search_compare.json").read_text(encoding="utf-8")),
        "collapse": json.loads((WEB / "collapse.json").read_text(encoding="utf-8")),
        "evolution_log": pd.read_csv(ROOT / "results" / "evolution_log.csv"),
        "collapse_log": pd.read_csv(ROOT / "results" / "collapse_log.csv").set_index("gen"),
    }


def expect(page, *phrases):
    for phrase in phrases:
        assert phrase in page, f"the overview should say {phrase!r} (worked out from the saved results)"


def test_baseline_numbers(page, saved):
    b = saved["baseline"]
    expect(
        page,
        f"{pct(b['score'])} of plots right that it has never seen",
        f"{pct(b['train_score'], 0)} on the plots it learned from",
        f"{b['training_plots']:,} plots it learned from",
        f"up to {b['tree_depth']} yes/no questions",
        f"{b['tree_leaves']:,} final answers",
        f"about one for every {WORDS[round(b['training_plots'] / b['tree_leaves'])]} training plots",
    )


def test_evolution_numbers(page, saved):
    e, base = saved["evolution"], saved["baseline"]
    gens = e["generations"]
    best, first = gens[-1]["best"], gens[0]["best"]
    held_out = base["held_out_plots"]
    possible = e["population"] + (len(gens) - 1) * (e["population"] - e["keep"])
    expect(
        page,
        f"Run for {len(gens)} generations, the improvement loop reached {pct(best)}",
        f"about {round((best - base['score']) * 100)} points above the plain tree",
        f"gets {pct(best, 2)} of held-out plots right",
        f"Generation 1's ten random models already reached {pct(first, 2)}",
        f"only {e['models_trained']} of a possible {possible} models were trained",
        # Mistakes on the held-out plots, before and after.
        f"Mistakes fell from {round(held_out * (1 - base['score'])):,} to {round(held_out * (1 - best)):,}",
    )
    fewer = 1 - (1 - best) / (1 - base["score"])
    expect(page, f"It makes {round(fewer * 100)}% fewer mistakes than the plain tree")


def test_evolution_model_families(page, saved):
    log, base = saved["evolution_log"], saved["baseline"]["score"]
    distinct = log.drop_duplicates("label")
    by_kind = distinct.groupby("model")["score"]
    expect(
        page,
        f"{(distinct['score'] > base).sum()} of the {len(distinct)} distinct models beat {pct(base)}",
        f"Extra trees had a median of {pct(by_kind.median()['extra_trees'])}",
        f"random forests a best of {pct(by_kind.max()['random_forest'])}",
    )


def test_race_numbers(page, saved):
    r = saved["race"]
    names = {"evolution": "the loop's runs finished", "optuna": "Optuna's", "random": "random guessing's"}
    for method, words in names.items():
        bests = [run["best"] for run in r[f"{method}_runs"]]
        expect(
            page,
            f"{words} between {pct(min(bests), 2)} and {pct(max(bests), 2)}",
            pct(r[method][-1], 2),  # each method's middle run after the full budget
        )
    loop_bests = [run["best"] for run in r["evolution_runs"]]
    expect(
        page,
        f"same budget of {r['trials']} models",
        f"every run between {pct(min(loop_bests))} and {pct(max(loop_bests))}",
        # After 20 models, random guessing's middle run led the loop's.
        f"{pct(r['random'][19], 2)} against the loop's {pct(r['evolution'][19], 2)}",
    )


def test_collapse_numbers(page, saved):
    c = saved["collapse"]
    runs = {run["share"]: run["accuracy"] for run in c["real_share_runs"]}
    made_up, half = runs[0.0], runs[0.5]
    expect(
        page,
        f"the first copy cost {points(made_up[0] - made_up[1])} points",
        f"fell from {pct(made_up[0], 2)} to {pct(made_up[1], 2)} on real plots",
        f"ten generations in, {pct(made_up[-1], 2)}",
        f"to {pct(made_up[-1])} after ten generations",
        f"held it between {pct(min(half[1:]))} and {pct(max(half[1:]))}",
        f"10% real still slid, to {pct(runs[0.1][-1])}",
    )
    # Flat after the first copy at 25%, 50% and 75% real: the page quotes generation 10.
    expect(page, f"(at {pct(runs[0.25][-1])}, {pct(runs[0.5][-1])} and {pct(runs[0.75][-1])})")
    spread = [g["diversity"] for g in c["generations"]]
    expect(page, f"kept {round(min(spread) * 100)}% to {round(max(spread) * 100)}% of the real data's spread")


def test_collapse_cover_types(page, saved):
    log = saved["collapse_log"]
    start, end = log.loc[0], log.loc[log.index.max()]
    cotton_plots = 23  # Cottonwood/willow plots among the held-out plots (notebook 01's split)
    expect(
        page,
        f"Cottonwood/willow went from {pct(start[f'recall_{COTTONWOOD}'])} found "
        f"to {pct(end[f'recall_{COTTONWOOD}'])} "
        f"({round(start[f'recall_{COTTONWOOD}'] * cotton_plots)} of {cotton_plots} plots "
        f"to {round(end[f'recall_{COTTONWOOD}'] * cotton_plots)})",
        f"Aspen from {pct(start[f'recall_{ASPEN}'], 0)} to {pct(end[f'recall_{ASPEN}'], 0)}",
        f"Douglas-fir from {pct(start[f'recall_{DOUGLAS_FIR}'], 0)} to {pct(end[f'recall_{DOUGLAS_FIR}'], 0)}",
        # The loop's winner is generation 0 of the collapse run: Aspen only reached 51%.
        f"Aspen only reached {pct(start[f'recall_{ASPEN}'], 0)}",
    )


def test_real_only_numbers(page, saved):
    """Real plots alone against the same real plots with made-up ones added (notebook 04, Step 9).
    The mixed run is averaged over generations 1 to 10, as the notebook does."""
    c = saved["collapse"]
    runs = {run["share"]: run["accuracy"][1:] for run in c["real_share_runs"]}
    mixed = {share: sum(acc) / len(acc) for share, acc in runs.items()}
    gaps = [row["accuracy"] - mixed[row["share"]] for row in c["real_only"]]
    quarter = next(row["accuracy"] for row in c["real_only"] if row["share"] == 0.25)
    expect(
        page,
        f"{points(min(gaps))} to {points(max(gaps))} points higher at every share",
        f"(a quarter real: {pct(quarter)} against {pct(mixed[0.25])})",
    )
