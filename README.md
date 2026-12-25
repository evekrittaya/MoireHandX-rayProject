# MoireHandX-rayProject
https://evekrittaya.github.io/MoireHandX-rayProject/

A Task-Aware Deep Learning Model for Bone Age Assessment from Moiré-Affected Hand X-ray Images Captured with Smartphones

Students: Boonyarat Senjan and Krittaya Nikornkul
Advisor: Pitchaya Wiratchotisatian

## Project structure

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Research website, workflow galleries and [project timeline](https://evekrittaya.github.io/MoireHandX-rayProject/#gantt) |
| [assessment.html](assessment.html) | Bone age assessment interface |
| [gantt.html](gantt.html) | Standalone project timeline |
| [static/](static/) | Stylesheets, JavaScript, images and fonts |
| [backend/](backend/) | Flask API, inference pipeline, model checks, tests and Python dependencies |
| [Dockerfile](Dockerfile) | Container build from the repository root |

## Local preview

Run these commands from the repository root.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
MOIRE_HOST=127.0.0.1 .venv/bin/python backend/app.py
```

Open http://127.0.0.1:5003/MoireProject and press Ctrl+C in Terminal to stop the server.

## Editing

- Edit the abstract, keywords, Report link and GitHub link in [index.html](index.html).
- Find the paired radiographs in `static/hand-comparison.png` and the galleries in [static/workflow/](static/workflow/).
- The embedded schedule uses [schedule.js](static/onepage/schedule.js).

## Assessment

GitHub Pages provides a preview only. Predictions require Flask, ML dependencies and three private model files.
See the [Web App setup guide](backend/WEBAPP.md). Keep private model files in `models/` at the repository root or set `MOIRE_MODELS`.
