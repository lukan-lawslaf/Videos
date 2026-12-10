# Independent QC Report — VENOM

**Pass:** `<Pass 1: Script & Fact-Check | Pass 2: Final Render, Audio & Thumbnail>`  
**Run ID / Slug:** `<YYYY-MM-DD-topic-slug>`  
**Reviewer:** `@checker` (Independent Fresh Context)  
**Rubric:** `context/evaluation_rubric.md`

---

## 1. Verdict

**Status:** `<Confirmed / Approved | Revisions Required>`

---

## 2. Rubric Scorecard (1–5; All >= 4 Required to Pass)

| Criterion | Score (1–5) | Verified Concrete Evidence (Files, URLs, Metrics, Frames) |
| --- | --- | --- |
| 1. `<Criterion 1>` | `<1-5>` | `<Exact observed evidence>` |
| 2. `<Criterion 2>` | `<1-5>` | `<Exact observed evidence>` |
| 3. `<Criterion 3>` | `<1-5>` | `<Exact observed evidence>` |
| 4. `<Criterion 4>` | `<1-5>` | `<Exact observed evidence>` |
| 5. `<Criterion 5>` | `<1-5>` | `<Exact observed evidence>` |

---

## 3. Deterministic Evidence Log (Pass 2)

- **Video File:** `<out/<slug>.mp4>`
- **`qa_probe.py` Result:** `<PASS | FAIL>` (`<width>x<height>`, `<fps> fps`, `<duration>s`, `<pix_fmt>`)
- **Audio Mix (`loudnorm`):** `<integrated_lufs> LUFS`, `<true_peak_dbtp> dBTP`, dead gaps: `<count>`
- **Inspected Frame PNGs (`read_file`):**
  - `<path/frame_01.png>`: `<Observation: focal legibility, safe zone, zero clipping>`
  - `<path/frame_02.png>`: `<Observation>`
- **Thumbnail / Cover Check:** `<path/thumbnail.png>` — `<0.5s squint legibility + bottom-right clearance check>`
- **License & Attribution Audit:** `<Checked attribution.json against YouTube description; zero CC BY-NC/ND assets>`

---

## 4. Required Fixes (Only if `Revisions Required`)

- *(Leave empty when `Confirmed / Approved`.)*
- `[Blocker / Fix #1]` -> Owner (`@script-researcher` or `@director`) + exact change required.
