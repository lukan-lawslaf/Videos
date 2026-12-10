# Evaluation Rubric — VENOM Independent Quality Control (`evaluation_rubric.md`)

**Scoring Scale (1–5 per criterion):**
- `5` — Exceptional, ready to publish with zero caveats
- `4` — Strong, meets channel standards with at most minor optional polish
- `3` — Borderline / acceptable only if non-blocking (needs attention if core hook/sync/clarity lags)
- `2` — Fails standard — **MUST revise before proceeding**
- `1` — Critical defect / blocker — **MUST reject and fix**

**Passing Gate Rule:**
- **ALL criteria must score `>= 4`**, AND **zero critical blockers** (policy/license violations, unverified claims, audio clipping/missing track, safe-zone cutoff, AI-slop aesthetics, or duration mismatch).
- **Confirmed / Approved Rule:** When every criterion scores `>= 4` with verified concrete evidence, the Checker MUST issue **`Confirmed / Approved`** without inventing nitpicks or unnecessary churn.

---

## Pass 1: Script, Fact-Check & Shot List Rubric

| # | Criterion | What Checker Must Verify | Required Evidence |
| --- | --- | --- | --- |
| 1 | **Factual Accuracy & Citations** | Every statistic, date, quote, and historical/technical claim matches verified primary/reputable sources; no hallucinated figures. | URLs/sources verified per key claim in `qa_report.md`. |
| 2 | **Hook & Retention Architecture** | 0–3s (Shorts) or 0–30s (Long-form) opens with immediate stakes/contrast; zero filler greeting; pattern interrupts planned every 3–5s (Shorts) / 4–8s micro & 45–60s macro (16:9); Shorts loop cleanly. | Quoted opening lines, loop transition line, beat timing table. |
| 3 | **Duration & Word-Count Alignment** | Spoken word count (`~150–170 WPM`) + planned SFX/breathing gaps match confirmed Gate 2 target duration (`<= 58s` for Shorts; ±10% of 16:9 target). | Exact word count (excluding `[emotion]` tags) and projected runtime math. |
| 4 | **Visual Craft & Anti-Slop Direction** | Topic-specific `ArtDirection` defined (no generic neon AI slop); consistent VENOM opening/closing bookends; concrete mix of Wikimedia, Nano Banana layers/edits/GIFs, Three.js 3D, or HyperFrames scenes. | Scene-by-scene shot list audit citing asset sources & layer specs. |
| 5 | **License & Packaging Readiness** | Planned Wikimedia/Freesound queries filter out `CC BY-NC`/`ND`; title, thumbnail concept (non-duplicate with title, clear bottom-right), tags, and `[emotion]` TTS tags are complete. | License plan, title/thumbnail contrast check, metadata check. |

---

## Pass 2: Final Rendered Video, Audio & Thumbnail QC Rubric

| # | Criterion | What Checker Must Verify | Required Evidence |
| --- | --- | --- | --- |
| 1 | **Deterministic Technical Spec** | Exact pixel dimensions (`1080×1920` Shorts or `1920×1080` 16:9), steady FPS (`30`/`60`), `yuv420p` H.264, `ffprobe` duration matches script/target, non-zero video & audio streams. | Exact `scripts/qa_probe.py` JSON metrics. |
| 2 | **Audio Mix & Loudness (`-14 LUFS`)** | Integrated loudness `-15.5` to `-12.5 LUFS`, True Peak `<= -1.0 dBTP`, narration crisp & artifact-free (`s2.1-pro-free`), music properly ducked, SFX balanced, no dead silence gaps. | `qa_probe.py` `loudnorm` I/LRA/TP values + silence scan output. |
| 3 | **Visual Craft & Anti-Slop Inspection** | Extracted PNG snapshots inspected directly via `read_file`: rich layered depth, crisp typography, topic-authentic palette (no garish neon AI slop), clean Nano Banana cutouts/relighting, consistent VENOM intro/outro bookends, zero text clipping or broken images. | List of inspected frame PNG paths (`out/qc_frames/...`) + frame-by-frame observations. |
| 4 | **Safe Zones & Caption Sync** | Shorts captions & graphics clear top `140px` and bottom `22%`; 16:9 captions clear lower-third edges; caption timing/wording matches spoken audio & stays legible. | Visual inspection of caption frames + SRT/JSON spot check against audio duration. |
| 5 | **Thumbnail & Metadata Compliance** | Custom thumbnail (16:9) or cover frame passes 0.5s squint test, avoids repeating title text, keeps bottom-right timestamp corner clear; YouTube description contains full verified CC BY / CC BY-SA attributions and no leaked secrets. | Inspected thumbnail PNG path + verified `attribution.json` cross-check against description text. |
