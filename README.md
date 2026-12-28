# Model Loop Lab

Can AI build better AI? This project runs a model-search loop on Colorado forest data (Forest Covertype), measures how much each generation improves, races it against Optuna and random guessing, and then shows a loop that breaks: models trained only on earlier models' synthetic data.

The findings are published as a static site at https://schirko.com/scott/model-loop-lab/.

## Run it

```powershell
py -3.14 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-lock.txt
Copy-Item .env.example .env
.venv\Scripts\python -m pytest
.venv\Scripts\python scripts\build_site.py
```

## Project documents

All in `docs/`. Start with the Development Guide.

- `docs/Beginning-End-Development-Guide.md`: the main record: how the pieces fit, the tech stack, decisions and the full change log
- `docs/Project-Brief.md`: why the project exists, who it is for, and what is in and out of scope
- `docs/Learning-Guide.md`: what was built and why, in plain language, and the rules for working on the project
- `docs/Technical-Design.md`: how the code is built: parts, data files, commands, and the business rules with their tests
- `docs/Site-Milestones.md`: the plan and where each milestone stands
- `docs/Enhancements-and-Bugs.md`: the working list of what to do next
- `docs/Training-Guide.md`: running the project day to day, and upkeep
- `docs/Fallback-Guide.md`: rebuilding the code and local setup on a new PC
- `docs/Disaster-Recovery.md`: re-creating every part of the project from scratch, from a new PC to the published site
- `docs/Security.md`: every protection and check
- `docs/Site-Plan.md`, `docs/Users-Manual.md`, `docs/Pre-Launch-Checklist.md`: the published site: its pages and look, how visitors use it, and the checks before each big release
- `docs/FINDINGS.md` and `docs/PRESENTATION_PLAN.md`: every finding, and the slide-by-slide plan for the presentation
