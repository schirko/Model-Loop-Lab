"""Keeps docs/Disaster-Recovery.md complete as the project grows (E-036).

A new source file, notebook, test, page or presentation file must be listed in
the document's file inventory, and every Python package must be pinned, or
these tests fail.
"""

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
DOC = (DOCS / "Disaster-Recovery.md").read_text(encoding="utf-8")

SKIP_PARTS = {"__pycache__", "node_modules", "out", ".ipynb_checkpoints"}


def project_files():
    """The files the document must name: code, notebooks, tests, pages and deck source."""
    patterns = [
        "src/*.py",
        "scripts/*.py",
        "scripts/*.js",
        "baseline/*.py",
        "tests/*.py",
        "notebooks/*.ipynb",
        "site/**/*.html",
        "site/assets/*",
        "presentation/*.js",
        "presentation/*.py",
        "presentation/*.json",
    ]
    found = set()
    for pattern in patterns:
        for path in ROOT.glob(pattern):
            if path.is_file() and not SKIP_PARTS & set(path.parts):
                found.add(path.relative_to(ROOT).as_posix())
    return sorted(found)


def test_every_project_file_is_in_the_recovery_document():
    published_deck = "site/presentation/"  # listed as a group: site/presentation/*
    missing = [f for f in project_files() if f not in DOC and not f.startswith(published_deck)]
    assert not missing, f"Add these to docs/Disaster-Recovery.md, Section 3: {missing}"


def test_root_files_are_in_the_recovery_document():
    for name in [
        "requirements.txt",
        "requirements-lock.txt",
        "requirements-presentation.txt",
        "pytest.ini",
        ".env.example",
        ".gitignore",
        "README.md",
        "pyproject.toml",
        "requirements-dev.txt",
        ".pre-commit-config.yaml",
    ]:
        assert (ROOT / name).exists(), name
        assert f"`{name}`" in DOC, f"Add {name} to docs/Disaster-Recovery.md, Section 3"


def requirement_lines(name):
    lines = (ROOT / name).read_text(encoding="utf-8").splitlines()
    return [l.strip() for l in lines if l.strip() and not l.strip().startswith("#")]


def test_python_packages_are_pinned():
    for name in [
        "requirements.txt",
        "requirements-lock.txt",
        "requirements-presentation.txt",
        "requirements-dev.txt",
    ]:
        loose = [l for l in requirement_lines(name) if not re.fullmatch(r"[A-Za-z0-9_.\-\[\]]+==[\w.]+", l)]
        assert not loose, f"{name}: pin these with ==: {loose}"


def test_lock_file_covers_the_direct_packages():
    def names(file):
        return {l.split("==")[0].lower().replace("_", "-") for l in requirement_lines(file)}

    assert names("requirements.txt") <= names("requirements-lock.txt")


def test_node_packages_are_pinned():
    deps = json.loads((ROOT / "presentation" / "package.json").read_text(encoding="utf-8"))["dependencies"]
    loose = {k: v for k, v in deps.items() if not re.fullmatch(r"\d+\.\d+\.\d+", v)}
    assert not loose, f"presentation/package.json: pin exact versions: {loose}"
    assert (ROOT / "presentation" / "package-lock.json").exists()


def test_node_overrides_are_pinned_and_documented():
    """Security overrides (package.json "overrides") use exact versions and are explained in Security.md."""
    overrides = json.loads((ROOT / "presentation" / "package.json").read_text(encoding="utf-8")).get("overrides", {})
    security = (ROOT / "docs" / "Security.md").read_text(encoding="utf-8")
    for name, version in overrides.items():
        assert re.fullmatch(r"\d+\.\d+\.\d+", version), f"override {name}: pin an exact version"
        assert f"`{name}` {version}" in security, f"explain the {name} override in docs/Security.md"


def test_deck_needs_nothing_outside_the_project():
    deck = (ROOT / "presentation" / "build_deck.js").read_text(encoding="utf-8")
    assert "process.env" not in deck, "build_deck.js must not load code from outside the project"


# The project documents the IntelliDec Project Documents Standard asks for (version 9, section 2).
STANDARD_DOCS = [
    "Project-Brief.md",
    "Site-Plan.md",
    "Beginning-End-Development-Guide.md",
    "Site-Milestones.md",
    "Enhancements-and-Bugs.md",
    "Security.md",
    "Fallback-Guide.md",
    "Disaster-Recovery.md",
    "Pre-Launch-Checklist.md",
    "Training-Guide.md",
    "Users-Manual.md",
    "Learning-Guide.md",
    "Technical-Design.md",
]


def test_project_documents_live_in_docs_only():
    """Every standard document is in docs/, listed in Section 3, and never left behind in the root."""
    for name in STANDARD_DOCS:
        assert (DOCS / name).exists(), f"docs/{name} is missing"
        assert f"`docs/{name}`" in DOC, f"Add docs/{name} to docs/Disaster-Recovery.md, Section 3"
        assert not (ROOT / name).exists(), f"{name} is in the project root as well as docs/: remove the root copy"
