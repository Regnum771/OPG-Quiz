# OPG Reader — Adaptive Panoramic Radiograph Trainer

A prototype study tool for dental students: identify anatomy on panoramic
radiographs and work through third-molar (wisdom tooth) diagnosis — should it
be removed, how difficult, malignant or benign. Bilingual EN/VI, aligned to the
Vietnamese RHM curriculum framework (Pell & Gregory, Winter, Parant, Pederson
modified index, Rood & Shehab).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Place your panoramic image at **`public/panorama.jpg`** (2444×1292).
Without it the app still runs — ROI overlays render on a placeholder so you can
calibrate coordinates.

## How it works

```
src/
  schema/enums.js        ← frozen controlled vocabulary (bilingual). Single source of truth.
  schema/validate.js     ← catches annotation contradictions (removal logic, suspicion vs features…)
  data/loadImages.js     ← auto-discovers films + JSON sidecars in src/films/. YOUR DATA.
  curriculum/modules.js  ← the modules (diagnostic dimensions), their prerequisite DAG, and the
                           synthesis dropdown each one unlocks. Single source of truth for progression.
  engine/generate.js     ← 16 templates × images → question pool. Each item tagged with moduleId
                           + a difficulty prior. Auto distractors.
  srs/scheduler.js       ← SM-2 spaced repetition + (tier,outcome) weakness weighting. localStorage.
  srs/progression.js     ← module completion state (pass a Test ≥80% to complete). localStorage.
  ui/CurriculumMap.jsx   ← home screen: module cards (locked/ready/completed), entry to Revision.
  ui/TestRunner.jsx      ← per-module exam (no feedback until the end) that gates completion.
  ui/QuestionStage.jsx   ← shared radiograph + question layout (used by Revision and Test).
  ui/QuestionCard.jsx    ← one question; examMode auto-advances without revealing answers.
  App.jsx                ← mode routing: Curriculum ⇄ Test ⇄ Revision
```

## Modules, Test & Revision

Questions are grouped into **modules** — one per diagnostic dimension (anatomy, eruption,
Winter angulation, Pell & Gregory, IAN relationship, pathology, malignancy, removal
difficulty, Parant class, removal decision) plus film-quality appraisal.

- **Test** (per module): a short exam, no feedback until the end. Score **≥80%** to *complete*
  the module. Modules unlock along a **prerequisite graph** (e.g. removal difficulty needs
  Winter + Pell & Gregory; the removal decision needs IAN + pathology + difficulty).
- **Revision**: spaced-repetition practice over the **cumulative pool of completed modules** —
  it grows as you pass more Tests.
- **Synthesis**: a capstone diagnosis built from **dropdowns** — one per unlocked diagnostic
  dimension, so it grows from a single dropdown to the full ~10-field diagnosis as you complete
  modules. Each field is graded independently (exact / ordinal-partial / set-membership) and
  feeds the ability θ of its module.

The dentist labels images **externally** in this JSON shape; the app imports and
generates questions. No labeling UI, no auth, no backend — by design for v1.

### The 16 templates (by tier)

| Tier | Templates |
|---|---|
| Identification & Recall | locate structure (click), name highlighted, Winter angulation, eruption status, Pell & Gregory ramus, Pell & Gregory depth |
| Comparison & Contrast | confusion pair, follicle vs cyst, density match |
| Application & Problem-Solving | IAN next step, removal decision, Parant class, removal difficulty |
| Analysis & Evaluation | malignancy eval, synthesis diagnosis (dropdowns), film-quality critique |

Each template declares which **module** it belongs to (see `curriculum/modules.js`); a template
fires only on images whose annotations carry the fields it needs.

## ⚠️ ROI coordinates are placeholders

Every `roi` in `labeledImages.js` is marked `roi_placeholder: true`. They are
scaled to 2444×1292 using *typical* OPG anatomy positions, **not measured from
your film**. Toggle **ROIs ON** in the app to see them overlaid, then edit the
coords (bbox `[x,y,w,h]` or polygon `points`) to match. The click-to-identify
questions grade against these, so calibrate before real use.

## Adaptive Revision (IRT-lite + spaced repetition)

Revision is adaptive on two axes:

- **Retention** — SM-2 spaced repetition decides *when* an item is due (interval, ease).
- **Ability** — a Rasch/IRT-lite model tracks one ability **θ per module**, updated online
  after every answer against that item's **difficulty `b`** (a prior derived at generation
  time from tier, target size, distractor closeness…). Mastery shown on the map is `σ(θ)`.

The scheduler serves **due items first** (retention), then within the candidate set ranks by a
blend of overdue pressure, **desirable difficulty** (prefers items where p(correct) ≈ 0.75 —
challenging but winnable), module weakness, and a little exploration. Weak students get easier
items; as θ rises the engine serves harder ones. Candidates are sampled, so selection stays
cheap as the pool grows to thousands of items.

## Persistence

Uses localStorage (works in local/Vite, CodeSandbox, etc.): SM-2 state, per-module ability θ,
accuracy buckets, and module completion all survive refresh and across days — which is what
makes spaced repetition and the ability estimate actually work.

(Note: localStorage does **not** work inside the Claude artifact sandbox; it
falls back to in-memory there. Running locally as intended, it persists.)

## Not yet built (parked)

- **LLM grading (pluggable, off by default)** — an optional free-text justification on the
  synthesis diagnosis, graded against a rubric via the Anthropic API. Designed as a swappable
  module so the app ships as a static front-end with no backend.
- Online calibration of item difficulty `b` from real response data (θ adapts today; `b` is a
  fixed prior).
- Multi-image import UI, auth, dentist annotation tool.

## Extending

- **More images:** add objects to the array in `labeledImages.js`. Templates fire
  automatically on whatever fields are present.
- **New question type:** add a template object to the `templates` array in
  `generate.js` (declare `requires`/preconditions implicitly by filtering).
- **New vocabulary:** add to the relevant enum in `enums.js`; distractors and
  bilingual rendering pick it up for free.
