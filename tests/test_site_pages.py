"""Checks on the real site/ folder: every page meets the portfolio rules,
and every chart data file has the fields its page reads."""

import json
from pathlib import Path

import build_site
import pytest

SITE = Path(__file__).resolve().parent.parent / "site"
PAGES = sorted(SITE.rglob("*.html"))


@pytest.mark.parametrize("page", PAGES, ids=lambda p: str(p.relative_to(SITE)))
def test_page_has_portfolio_markers(page):
    html = page.read_text(encoding="utf-8")
    assert build_site.missing_markers(html) == []
    assert html.index("sx-backbar") < html.index("<main"), "back bar must come first in <body>"


@pytest.mark.parametrize("page", PAGES, ids=lambda p: str(p.relative_to(SITE)))
def test_crumb_matches_card_name(page):
    assert '<span class="sx-crumb">Model Loop Lab</span>' in page.read_text(encoding="utf-8")


def load(name):
    return json.loads((SITE / "data" / f"{name}.json").read_text(encoding="utf-8"))


def test_evolution_data_shape():
    d = load("evolution")
    assert {"sample", "baseline", "generations"} <= d.keys()
    for g in d["generations"]:
        assert g["worst"] <= g["median"] <= g["best"] <= 1
        assert len(g["top"]) >= 1


def test_search_compare_lines_never_go_down():
    d = load("search_compare")
    for key in ("evolution", "optuna", "random"):
        line = d[key]
        assert len(line) == d["trials"]
        assert all(a <= b for a, b in zip(line, line[1:], strict=False)), f"{key} best-so-far dropped"


def test_collapse_data_shape():
    d = load("collapse")
    gens = d["generations"]
    assert gens[0]["gen"] == 0
    for g in gens:
        assert 0 <= g["real_test_accuracy"] <= 1
        assert len(g["elevation_hist"]["bins"]) == len(g["elevation_hist"]["counts"])


def test_baseline_data_shape():
    d = load("baseline")
    assert {"sample", "label", "score", "train_score"} <= d.keys()
    assert 0 < d["score"] <= d["train_score"] <= 1


def test_overview_quotes_the_saved_baseline():
    """The overview's baseline must match notebook 01's saved result, when it exists."""
    saved = SITE.parent / "results" / "web" / "baseline.json"
    if not saved.exists():
        pytest.skip("notebook 01 has not saved its baseline yet")
    score = json.loads(saved.read_text(encoding="utf-8"))["score"]
    page = (SITE / "index.html").read_text(encoding="utf-8")
    assert f"{score:.1%}" in page, f"overview should quote the saved baseline {score:.1%}"


def test_overview_has_no_sample_numbers():
    """The overview shows real results only; sample data stays on the experiment pages."""
    page = (SITE / "index.html").read_text(encoding="utf-8")
    assert "data-sample-for" not in page
    assert "86.7%" not in page and "46.0%" not in page


def test_overview_presentation_matches_the_deck():
    """The overview's slide count and download sizes must match the published deck."""
    info_path = SITE / "presentation" / "deck.json"
    if not info_path.exists():
        pytest.skip("presentation not built yet")
    info = json.loads(info_path.read_text(encoding="utf-8"))
    page = (SITE / "index.html").read_text(encoding="utf-8")
    assert f"{info['slides']} slides" in page
    for size in info["sizes"].values():
        assert size in page, f"overview should show the file size {size}"
    for name in [
        "cover.png",
        "model-loop-lab-story.pdf",
        "model-loop-lab-story.pptx",
        "model-loop-lab-story.html",
        "model-loop-lab-story-slides.zip",
    ]:
        assert (SITE / "presentation" / name).exists(), name


def test_overview_quotes_the_saved_race_and_collapse():
    """The overview's notebook 03 and 04 numbers must match the saved results, when they exist."""
    web = SITE.parent / "results" / "web"
    page = (SITE / "index.html").read_text(encoding="utf-8")
    race, collapse = web / "search_compare.json", web / "collapse.json"
    if not (race.exists() and collapse.exists()):
        pytest.skip("notebooks 03 and 04 have not saved their results yet")
    gens = json.loads(collapse.read_text(encoding="utf-8"))["generations"]
    assert f"{gens[-1]['real_test_accuracy']:.1%}" in page
    assert f"{gens[-1]['with_real_accuracy']:.1%}" in page
    cmp = json.loads(race.read_text(encoding="utf-8"))
    for method in ("evolution", "optuna", "random"):
        assert f"{cmp[method][-1]:.2%}" in page, f"overview should quote {method}'s middle run {cmp[method][-1]:.2%}"


def test_github_links_use_the_repo_name():
    """The repo was renamed Model-Loop-Lab on 2026-12-10; no page or build template may use the old name."""
    import build_site

    assert build_site.REPO_URL == "https://github.com/schirko/Model-Loop-Lab"
    assert build_site.REPO_URL in build_site.BACKBAR
    for page in SITE.rglob("*.html"):
        assert "github.com/schirko/model-loop-lab" not in page.read_text(encoding="utf-8"), page.name


def test_overview_links_to_the_milestones_and_notebooks():
    """The portfolio card asks for a milestone line near the top and a notebooks index."""
    html = (SITE / "index.html").read_text(encoding="utf-8")
    line = html.index("<!-- milestone-line -->")
    assert line < html.index('id="findings"'), "the milestone line belongs near the top"
    assert 'href="/scott/model-loop-lab/milestones/"' in html
    assert 'href="/scott/model-loop-lab/notebooks/"' in html
    milestones = (SITE / "milestones" / "index.html").read_text(encoding="utf-8")
    assert "<!-- milestone-table -->" in milestones and "<!-- /milestone-table -->" in milestones
    notebooks = (SITE / "notebooks" / "index.html").read_text(encoding="utf-8")
    for nb in sorted((SITE.parent / "notebooks").glob("[0-9][0-9]_*.ipynb")):
        assert f"/scott/model-loop-lab/notebooks/{nb.stem}.html" in notebooks, f"list {nb.stem} on the notebooks page"


def test_back_bar_links_to_the_milestones_page():
    """The portfolio asks every project's back bar to link its milestones page (2026-12-20)."""
    import build_site

    assert '/scott/model-loop-lab/milestones/">Milestones</a>' in build_site.BACKBAR
    for page in SITE.rglob("index.html"):
        html = page.read_text(encoding="utf-8")
        links = html[html.index('class="sx-links"') : html.index("</span>", html.index('class="sx-links"'))]
        assert 'href="/scott/model-loop-lab/milestones/">Milestones</a>' in links, (
            f"add Milestones to the back bar of {page}"
        )


def test_pages_load_no_outside_scripts_and_no_inline_script():
    """Security S11 and S24: every script is the project's own file, so the pages work under a strict
    Content-Security-Policy and nothing runs from another site. The offline presentation page is a
    single self-contained download, so it is the one exception."""
    import re

    for page in SITE.rglob("*.html"):
        if page.parent.name == "presentation":
            continue
        html = page.read_text(encoding="utf-8")
        for tag in re.findall(r"<script\b[^>]*>", html):
            src = re.search(r'src="([^"]+)"', tag)
            assert src, f"inline <script> in {page}: move it into site/assets/"
            assert src.group(1).startswith("/scott/model-loop-lab/assets/"), f"outside script {src.group(1)} in {page}"
        assert not re.search(r"\son[a-z]+=\"", html), f"inline event handler in {page}"
