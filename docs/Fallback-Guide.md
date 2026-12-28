# Model Loop Lab: Fallback Guide

From a new or restored PC to a running project: the code, the Python environment, the settings file, the tests and PyCharm. Anything outside the PC (the published site, the portfolio card, the server) is in [`Disaster-Recovery.md`](Disaster-Recovery.md).

*Written 2026-12-18, when the project adopted the IntelliDec Project Documents Standard (version 9). The steps moved here from Disaster-Recovery.md, Section 4, which now links to this guide, so they are kept in one place.*

**How long it takes:** about 15 minutes with the tools already installed. The results are committed, so nothing has to be rerun to get back to a working project.

---

## 1. Tools to install

| Tool | Version in use | Needed for | Where to get it |
|---|---|---|---|
| Python | 3.14.7 (64-bit, Windows) | Everything | python.org. On the project PC it is installed in the owner's user folder, under `AppData\Local\Programs\Python\Python314` |
| Git | any recent | Cloning and committing | git-scm.com |
| PyCharm | any recent | Editing and running notebooks | jetbrains.com |
| Node.js | 22 LTS | Presentation and card screenshot only | nodejs.org |
| LibreOffice | 24.2 or later | Presentation PDF only | libreoffice.org; add `C:\Program Files\LibreOffice\program` to PATH |
| Poppler (`pdftoppm`) | 24.02 or later | Presentation slide images only | "Poppler for Windows" release; add its `Library\bin` to PATH |
| gitleaks | 8.30.1 or later | The secrets check that runs on every commit (coding baseline) | `winget install Gitleaks.Gitleaks`; check `gitleaks version` in a new terminal |

Only Python, Git and PyCharm are needed to run the notebooks, the tests and the site build. The presentation tools are covered in Disaster-Recovery, Sections 8 and 9.

## 2. Get the code

In PowerShell:

```powershell
cd B:\Development\Python
git clone https://github.com/schirko/Model-Loop-Lab.git model-loop-lab
cd model-loop-lab
```

The last word of the clone command keeps the folder name `model-loop-lab` in lower case. Every path in the project expects it, and so does the build's `SITE_DIR` check. The GitHub repo itself is named `Model-Loop-Lab`.

Or restore the folder from the owner's local backup instead of cloning.

## 3. Create the Python environment

Use the full path to Python 3.14 if several Pythons are installed:

```powershell
cd B:\Development\Python\model-loop-lab
py -3.14 -m venv .venv
.venv\Scripts\python -m pip install -r requirements-lock.txt
```

- `requirements-lock.txt` gives the exact versions the published results were made with (74 packages). `requirements.txt` (the direct packages, pinned) also works.
- **Always call `.venv\Scripts\python` by its path.** On this PC a plain `python` can run another project's environment (bug B-006).

Then the development tools and the checks git runs by itself (IntelliDec coding baseline; gitleaks must be installed first, section 1):

```powershell
cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
.venv\Scripts\python.exe -m pip install -r requirements-dev.txt; .venv\Scripts\python.exe -m pre_commit install
```

From then on every commit runs Ruff, gitleaks and the notebook check, and every push runs the tests (Training Guide, section 3a).

## 4. Create the settings file

```powershell
cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
Copy-Item .env.example .env -Force
```

`.env` holds one setting and no secrets:

| Setting | Value on the project PC | What it is |
|---|---|---|
| `SITE_DIR` | `B:\Development\Python\Schirko\scott\model-loop-lab` | Where the build publishes the site, inside the Schirko (portfolio) repo |

Change it if the Schirko folder lives elsewhere. The build refuses any folder not named `model-loop-lab`.

## 5. Check everything

```powershell
cd B:\Development\Python\model-loop-lab; .venv\Scripts\Activate.ps1
.venv\Scripts\python -m pytest -q
```

All tests should pass. A test is skipped, not failed, when a result file it checks hasn't been made yet.

## 6. Set up PyCharm

1. Open the `model-loop-lab` folder as a project.
2. Settings → Project → Python Interpreter → Add Interpreter → Existing → `B:\Development\Python\model-loop-lab\.venv\Scripts\python.exe`.
3. Open a notebook in `notebooks\` and choose the same `.venv` as its kernel (top right of the notebook).
4. If PyCharm ever reports that a file changed on disk, choose **Load File System Changes** (B-007, B-008).

The project is now back to a known-good state. Daily running is in [`Training-Guide.md`](Training-Guide.md); republishing the site is in Disaster-Recovery, Section 5.

## 7. Renaming or moving the project folder

The folder moved once already, on 2026-11-19, from `B:\_Dev\Python` to `B:\Development\Python`. After any rename or move:

1. **Rebuild the virtual environment.** Its `.exe` launchers keep the old path inside, so `.venv\Scripts\python` fails or runs the wrong Python. Delete `.venv` and repeat step 3.
2. **Point PyCharm at the new `.venv`** (step 6, items 2 and 3), and pick the kernel again in each notebook.
3. **Update `.env`** if the Schirko folder moved too (`SITE_DIR`).
4. **Update the tools that use the path:**
   - IntelliDec Desk's `projects.json` (in `B:\Development\Python\IntelliDec-Desk\docs\`);
   - the owner's backup jobs;
   - the Claude project's instructions;
   - the folder named in the first line of every command block (`cd B:\Development\Python\model-loop-lab; ...`).
5. **Search the documents** for the old path and update it: this guide, Disaster-Recovery, the Training Guide, the Learning Guide, `README.md` and `.env.example`. The code itself uses no fixed paths, apart from `tests/test_build_site.py`'s example path.
6. **Run the tests** (step 5) and a build (Training Guide), and log the move in the Development Guide's change log.

**Don't rename the folder to match the GitHub repo.** The repo is `Model-Loop-Lab`, but the folder, the site path and the build's `SITE_DIR` check use `model-loop-lab`.

## 8. If something goes wrong

| Problem | Fix |
|---|---|
| `py -3.14` not found | Install Python 3.14.7, or call it by its full path |
| `pip install` fails on one package | Check the Python version is 3.14; the lock file was made with 3.14.7 |
| `ModuleNotFoundError` when running a notebook | The kernel is not the project's `.venv`; pick it again (step 6) |
| Commands install into the wrong project | A plain `python` was used; use `.venv\Scripts\python` (B-006) |
| The build says "The portfolio folder does not exist" | Restore or clone the Schirko repo, or fix `SITE_DIR` in `.env` |
| Notebook 01 can't download the data | See Disaster-Recovery, Section 6, "If the data download fails" |
| Files written by Claude seem to revert | An editor saved its open copies over them; reload from disk and check the file sizes (B-007, B-008) |
