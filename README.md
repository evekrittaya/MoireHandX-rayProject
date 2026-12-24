# MoireHandX-rayProject
https://evekrittaya.github.io/MoireHandX-rayProject/

A Task-Aware Deep Learning Model for Bone Age Assessment from Moiré-Affected Hand X-ray Images Captured with Smartphones

Students: Boonyarat Senjan and Krittaya Nikornkul
Advisor: Pitchaya Wiratchotisatian

## Local preview

Open index.html or run the following commands from this folder.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python app.py
```

Open http://127.0.0.1:5003/MoireProject and press Ctrl+C in Terminal to stop the server.

## Editing

- Edit the Thai abstract and keywords in section #abstract in index.html.
- See WEBAPP.md for the assessment app. Keep the Report link in index.html.
- Update the GitHub anchor in index.html if the repository changes.
- The paired radiographs are in static/hand-comparison.png. This page does not perform inference.
- The project schedule is in gantt.html.
- GitHub Pages serves assessment.html as a preview only. Predictions require Flask and the three private model files. See [WEBAPP.md](WEBAPP.md).
