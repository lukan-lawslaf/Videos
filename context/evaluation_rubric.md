# Evaluation Rubric — VENOM Independent Quality Control (`evaluation_rubric.md`)

**Scoring Scale (1–5 per criterion):**
- `5` — Exceptional, ready to publish with zero caveats
- `4` — Strong, meets channel standards with at most minor optional polish
- `3` — Borderline / needs revision
- `2` — Fails standard — **MUST revise before proceeding**
- `1` — Critical defect / blocker — **MUST reject and fix**

**Passing Gate Rule:**
- **ALL criteria must score `>= 4`**, AND **zero critical blockers**.
- **Confirmed / Approved Rule:** When every criterion scores `>= 4` with verified concrete evidence, Checker MUST issue **`Confirmed / Approved`** cleanly without inventing nitpicks.

---

## Pass 1: Script, Fact-Check & Shot List Rubric

| # | Criterion | What Checker Must Verify | Required Evidence |
| --- | --- | --- | --- |
| 1 | **Factual Accuracy & Citations** | Every date, quote, statistic, and historical/technical claim matches verified primary/reputable sources; no hallucinated numbers or unverified claims. | URLs verified per key claim in `qa_report.md`. |
| 2 | **Non-Spoiler Hook & Story Arc** | `0–3s` (Shorts) or `0–30s` (Long-form) sets an unresolved mystery + stakes **without spoiling the ending/climax**; zero filler greetings; macro chapter resets (`60–90s` for 16:9); Shorts loop cleanly. | Quoted opening lines, loop/chapter check, explicit no-spoiler verification. |
| 3 | **Dramatic Hindi Pacing & CTA** | Written in natural dramatic Hindi/Hinglish (unless English requested); clean spoken word count matches target duration at **`125–140 WPM` (16:9)** or **`135–155 WPM` (Shorts)** without bureaucratic name-stacking; includes spoken Hindi Like & Subscribe CTA. | Exact word count (excluding `[...]` tags), WPM calculation, CTA quote. |
| 4 | **Visual Craft & Anti-Slop Direction** | Topic-native `ArtDirection`; prop-driven `VIDEO #N` intro + `TEAM VENOM` closing; hero visuals specify Nano Banana (`image-generator`), relit Wikimedia plates, HyperFrames, or PBR 3D (**no flat cartoon SVGs or unlit wireframe cubes**). | Scene-by-scene shot list audit + asset plan. |
| 5 | **License & CTR Packaging** | Planned queries exclude `CC BY-NC`/`ND`; title (`<= 60` chars) & thumbnail concept (1 focal subject, 0–3 words, non-duplicate with title, empty bottom-right) create a real curiosity gap; description budget fits `<= 4900` chars. | License plan, title/thumbnail contrast check, description char estimate. |

---

## Pass 2: Final Rendered Video, Audio & Thumbnail QC Rubric

| # | Criterion | What Checker Must Verify | Required Evidence |
| --- | --- | --- | --- |
| 1 | **Deterministic Technical Spec** | Exact dimensions (`1080×1920` Shorts or `1920×1080` 16:9), steady FPS (`>= 30`), `yuv420p` H.264, `ffprobe` duration matches target, non-zero video & audio streams. | Exact `scripts/qa_probe.py --props ...` JSON output. |
| 2 | **Audio Mix & Loudness (`-14 LUFS`)** | Integrated loudness `-15.5` to `-12.5 LUFS`, True Peak `<= -1.0 dBTP`, crisp Hindi narration (`s2.1-pro-free`), smooth ramped music ducking, spoken CTA audible on end-screen, zero accidental dead air. | `qa_probe.py` `loudnorm` I/LRA/TP + silence scan. |
| 3 | **Full-Variant Visual & Anti-Slop Inspection** | Inspected PNGs covering **Intro, Hook, every distinct `(kind, overlayVariant)` scene, Epilogue, and Closing** via `read_file`: rich depth, clean Devanagari/Latin font rendering, zero unlit dark wireframe boxes, zero flat placeholder SVGs, zero broken media. | Full list of inspected PNG paths (`out/qc_frames/...`) + per-frame notes. |
| 4 | **Safe Zones & Merged Caption Sync** | Shorts captions clear top `140px` & bottom `22%`; 16:9 captions crisp in lower third; `props.json` merged captions (including `closing_cta`) valid and aligned within video duration. | `qa_probe.py` `props_captions_check` + visual caption frame inspection. |
| 5 | **Thumbnail & Upload Pre-Flight** | Thumbnail passes `168×94` squint test, avoids repeating title text, keeps bottom-right corner clear, `< 2 MB`; `description.txt` passes `qa_probe.py --description-file` (`<= 4900` chars, zero `<`/`>`, full CC attributions, zero secrets). | Inspected thumbnail PNG path + `description_check` output + attribution audit. |
