# Independent QC Report — VENOM

**Pass:** `<Pass 1: Script, Non-Spoiler Hook & Pacing | Pass 2: Final Render, Full-Variant Frames, Thumbnail & Upload Pre-Flight>`  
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
- **`qa_probe.py --props ... --description-file ...` Result:** `<PASS | FAIL>` (`<width>x<height>`, `<fps> fps`, `<duration>s`, `<pix_fmt>`)
- **Audio Mix (`loudnorm`):** `<integrated_lufs> LUFS`, `<true_peak_dbtp> dBTP`, dead gaps: `<count>`
- **Merged `props.json` Captions Check:** `<valid, token_count, last_caption_end_sec>`
- **YouTube Description Check:** `<length_chars> chars (<= 4900), angle_brackets: false>`
- **Inspected Frame PNGs (`read_file` — Intro, Hook, Variants, Epilogue, Closing):**
  - `<path/intro_00.png>`: `<Observation>`
  - `<path/variant_...png>`: `<Observation>`
  - `<path/epilogue.png>`: `<Observation>`
  - `<path/closing_card.png>`: `<Observation>`
- **Thumbnail Check:** `<path/thumbnail.png>` — `<168x94 squint legibility + bottom-right clearance check>`
- **License & Attribution Audit:** `<Checked attribution.json against description.txt; zero CC BY-NC/ND assets>`

---

## 4. Required Fixes (Only if `Revisions Required`)

- *(Leave empty when `Confirmed / Approved`.)*
- `[Blocker / Fix #1]` -> Owner (`@script-researcher` or `@director`) + exact change required.
