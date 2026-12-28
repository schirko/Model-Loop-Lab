"""Tests for scripts/build_site.py."""

from pathlib import Path

import build_site
import pytest


def test_read_env_skips_comments_and_quotes(tmp_path):
    env = tmp_path / ".env"
    env.write_text('# comment\nSITE_DIR="B:\\Development\\x\\model-loop-lab"\n\nOTHER=1\n', encoding="utf-8")
    values = build_site.read_env(env)
    assert values["SITE_DIR"] == "B:\\Development\\x\\model-loop-lab"
    assert values["OTHER"] == "1"


def test_read_env_missing_file_is_empty(tmp_path):
    assert build_site.read_env(tmp_path / "nope.env") == {}


def test_check_target_refuses_wrong_folder(tmp_path):
    with pytest.raises(SystemExit):
        build_site.check_target(tmp_path / "scott")


def test_build_copies_site_and_overlays_results(tmp_path, monkeypatch):
    src = tmp_path / "site"
    (src / "data").mkdir(parents=True)
    good = "\n".join(build_site.REQUIRED_MARKERS.values())
    (src / "index.html").write_text(good, encoding="utf-8")
    (src / "data" / "evolution.json").write_text('{"sample": true}', encoding="utf-8")
    results = tmp_path / "results" / "web"
    results.mkdir(parents=True)
    (results / "evolution.json").write_text('{"sample": false}', encoding="utf-8")
    monkeypatch.setattr(build_site, "SITE_SRC", src)
    monkeypatch.setattr(build_site, "RESULTS_WEB", results)
    monkeypatch.setattr(build_site, "NOTEBOOKS", tmp_path / "no-notebooks")
    monkeypatch.setattr(build_site, "DOCS", tmp_path / "no-docs")

    target = tmp_path / "scott" / "model-loop-lab"
    target.parent.mkdir()
    problems = build_site.build(target)

    assert problems == []
    assert (target / "index.html").exists()
    assert '"sample": false' in (target / "data" / "evolution.json").read_text(encoding="utf-8")


def test_check_pages_reports_missing_back_bar(tmp_path):
    (tmp_path / "page.html").write_text("<html></html>", encoding="utf-8")
    problems = build_site.check_pages(tmp_path)
    assert len(problems) == 1 and "back bar" in problems[0]


def test_build_never_touches_portfolio_files(tmp_path, monkeypatch):
    """Standing rule: the build writes only inside scott/model-loop-lab/.
    The portfolio's own index.html and styles.css must be left exactly as they were."""
    src = tmp_path / "site"
    (src / "data").mkdir(parents=True)
    (src / "index.html").write_text("\n".join(build_site.REQUIRED_MARKERS.values()), encoding="utf-8")
    monkeypatch.setattr(build_site, "SITE_SRC", src)
    monkeypatch.setattr(build_site, "RESULTS_WEB", tmp_path / "no-results")
    monkeypatch.setattr(build_site, "NOTEBOOKS", tmp_path / "no-notebooks")
    monkeypatch.setattr(build_site, "DOCS", tmp_path / "no-docs")

    scott = tmp_path / "scott"
    scott.mkdir()
    (scott / "index.html").write_text("PORTFOLIO PAGE", encoding="utf-8")
    (scott / "styles.css").write_text("PORTFOLIO STYLES", encoding="utf-8")
    before = {p.relative_to(scott) for p in scott.rglob("*")}

    build_site.build(scott / "model-loop-lab")

    assert (scott / "index.html").read_text(encoding="utf-8") == "PORTFOLIO PAGE"
    assert (scott / "styles.css").read_text(encoding="utf-8") == "PORTFOLIO STYLES"
    new = {p.relative_to(scott) for p in scott.rglob("*")} - before
    assert all(p.parts[0] == "model-loop-lab" for p in new), f"wrote outside its folder: {new}"


def test_add_portfolio_chrome_puts_bar_first_in_body():
    page = "<html><head><title>x</title></head><body class='a'><p>hi</p></body></html>"
    out = build_site.add_portfolio_chrome(page)
    assert build_site.missing_markers(out) == []
    assert out.index("sx-backbar") < out.index("<p>hi</p>")
    assert out.index("/scott/backbar.css") < out.index("</head>")
    assert '<span class="sx-crumb">Model Loop Lab</span>' in out


def _write_notebook(path, with_output):
    import nbformat

    cell = nbformat.v4.new_code_cell("print('hello')")
    if with_output:
        cell.outputs = [nbformat.v4.new_output("stream", name="stdout", text="hello\n")]
    nb = nbformat.v4.new_notebook(cells=[nbformat.v4.new_markdown_cell("# Title"), cell])
    nbformat.write(nb, path)


def test_publish_notebooks_skips_unrun_notebooks(tmp_path):
    nbs = tmp_path / "notebooks"
    nbs.mkdir()
    _write_notebook(nbs / "01_run.ipynb", with_output=True)
    _write_notebook(nbs / "02_not_run.ipynb", with_output=False)
    site = tmp_path / "model-loop-lab"
    published = build_site.publish_notebooks(site, notebooks=nbs)
    assert published == ["01_run"]
    page = (site / "notebooks" / "01_run.html").read_text(encoding="utf-8")
    assert build_site.missing_markers(page) == []
    assert "hello" in page
    assert not (site / "notebooks" / "02_not_run.html").exists()


def test_publish_docs_renders_findings(tmp_path):
    docs = tmp_path / "docs"
    docs.mkdir()
    (docs / "FINDINGS.md").write_text("# Findings\n\n| a | b |\n|---|---|\n| 1 | 2 |\n", encoding="utf-8")
    site = tmp_path / "model-loop-lab"
    assert build_site.publish_docs(site, docs=docs) == ["FINDINGS"]
    page = (site / "docs" / "FINDINGS.html").read_text(encoding="utf-8")
    assert build_site.missing_markers(page) == []
    assert "<table>" in page and "<title>Findings - Model Loop Lab</title>" in page


def test_build_stops_if_portfolio_files_change(tmp_path, monkeypatch):
    """The guard: if anything during a build changed scott/index.html, the build stops with an error."""
    scott = tmp_path / "scott"
    scott.mkdir()
    (scott / "index.html").write_text("PORTFOLIO PAGE", encoding="utf-8")

    def bad_build(site_dir):
        site_dir.mkdir()
        (site_dir.parent / "index.html").write_text("OVERWRITTEN", encoding="utf-8")
        return []

    monkeypatch.setattr(build_site, "_build", bad_build)
    with pytest.raises(SystemExit, match="index.html"):
        build_site.build(scott / "model-loop-lab")


def test_no_project_code_names_the_portfolio_page():
    """No script in this project refers to the portfolio's index.html or styles.css by path."""
    root = Path(build_site.ROOT)
    files = (
        list((root / "scripts").glob("*.py"))
        + list((root / "scripts").glob("*.js"))
        + list((root / "presentation").glob("*.py"))
        + list((root / "presentation").glob("*.js"))
    )
    for f in files:
        text = f.read_text(encoding="utf-8")
        for bad in ("scott/index.html", "scott\\index.html", "scott/styles.css", "scott\\styles.css"):
            assert bad not in text, f"{f.name} mentions {bad}"


MILESTONES_MD = """## Current Status
- **Status:** In Progress

| # | Milestone | Status | Target date | Done date |
|---|---|---|---|---|
| M0 | Set up [items E-001 to E-006] | Done | - | 2026-11-15 |
| M1 | Live demo [optional; item E-018] | Planned | - | - |
| M2 | Notebook 02 | In Progress | 2026-12-30 | - |

# Title after the table
| not | the | milestone | table | row |
"""


def test_read_milestones_drops_internal_detail(tmp_path):
    md = tmp_path / "Site-Milestones.md"
    md.write_text(MILESTONES_MD, encoding="utf-8")
    rows = build_site.read_milestones(md)
    assert [r["id"] for r in rows] == ["M0", "M1", "M2"]
    assert rows[0] == {"id": "M0", "name": "Set up", "status": "Done", "done": "2026-11-15", "optional": False}
    assert rows[1]["optional"] and rows[1]["done"] == "" and "[" not in rows[1]["name"]
    assert build_site.milestone_line(rows) == "1 of 3 milestones done · Next: Live demo (optional)"
    done = [dict(r, status="Done") for r in rows]
    assert build_site.milestone_line(done) == "All 3 milestones done"


def test_build_fills_the_milestone_line_and_table(tmp_path, monkeypatch):
    src = tmp_path / "site"
    (src / "data").mkdir(parents=True)
    markers = "\n".join(build_site.REQUIRED_MARKERS.values())
    (src / "index.html").write_text(
        markers + "<p><!-- milestone-line -->Milestones<!-- /milestone-line --></p>", encoding="utf-8"
    )
    (src / "milestones").mkdir()
    (src / "milestones" / "index.html").write_text(
        markers + "<!-- milestone-table -->filled at build<!-- /milestone-table -->", encoding="utf-8"
    )
    docs = tmp_path / "docs"
    docs.mkdir()
    (docs / "Site-Milestones.md").write_text(MILESTONES_MD, encoding="utf-8")
    monkeypatch.setattr(build_site, "SITE_SRC", src)
    monkeypatch.setattr(build_site, "RESULTS_WEB", tmp_path / "no-results")
    monkeypatch.setattr(build_site, "NOTEBOOKS", tmp_path / "no-notebooks")
    monkeypatch.setattr(build_site, "DOCS", docs)
    target = tmp_path / "scott" / "model-loop-lab"
    target.parent.mkdir()

    assert build_site.build(target) == []
    overview = (target / "index.html").read_text(encoding="utf-8")
    assert "1 of 3 milestones done · Next: Live demo (optional)" in overview
    table = (target / "milestones" / "index.html").read_text(encoding="utf-8")
    assert "filled at build" not in table
    assert "<td>Set up</td>" in table and "2026-11-15" in table and "E-001" not in table


def test_the_real_milestone_file_reads_cleanly():
    rows = build_site.read_milestones(build_site.DOCS / build_site.MILESTONES_FILE)
    assert rows and all(r["id"].startswith("M") for r in rows)
    assert all(r["status"] in {"Planned", "In Progress", "Blocked", "Done", "Parked"} for r in rows)
    assert all("[" not in r["name"] for r in rows)
    assert all(r["done"] for r in rows if r["status"] == "Done"), "every Done milestone needs a done date"


def test_published_notebooks_leave_out_warning_messages(tmp_path):
    """B-011: warnings name local folders on the PC, so the published page drops them; real output stays."""
    import nbformat

    nb = nbformat.v4.new_notebook()
    cell = nbformat.v4.new_code_cell("x = 1")
    cell.outputs = [
        nbformat.v4.new_output(
            "stream", name="stderr", text="C:\\Users\\someone\\lib\\site.py:12: FutureWarning: this will change\n"
        ),
        nbformat.v4.new_output("stream", name="stdout", text="Accuracy 87.26%\n"),
    ]
    nb.cells = [cell]
    nbs = tmp_path / "notebooks"
    nbs.mkdir()
    nbformat.write(nb, str(nbs / "09_example.ipynb"))
    site = tmp_path / "site"
    assert build_site.publish_notebooks(site, nbs) == ["09_example"]
    page = (site / "notebooks" / "09_example.html").read_text(encoding="utf-8")
    assert "Accuracy 87.26%" in page
    assert "FutureWarning" not in page and "someone" not in page
