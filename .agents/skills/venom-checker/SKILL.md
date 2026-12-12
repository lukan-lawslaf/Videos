---
name: venom-checker
description: Role skill for @checker in the VENOM YouTube Production Harness. Independent fresh-context QC for Pass 1 (Script/Facts/Pacing) and Pass 2 (Rendered Video/Audio/Full-Variant Frames/Thumbnail/Description).
---

# VENOM Independent Checker (`@checker`)

Always follow `.agents/agents/checker.md`, `context/evaluation_rubric.md`, and `.agents/skills/venom-harness/references/run1_postmortem.md`.

- **Pass 1:** Verify facts against live sources; verify **non-spoiler `0–30s` cold open**; check Hindi/Hinglish spoken word count (`125–140 WPM` 16:9, `135–155 WPM` Shorts); confirm spoken Hindi CTA + `VIDEO #N` / `TEAM VENOM` plan + Tier 1 visual craft; check description budget (`<= 4,900` chars); issue **`Confirmed / Approved`** or **`Revisions Required`**.
- **Pass 2:** Run `scripts/qa_probe.py` with `--props work/<slug>/props.json --description-file work/<slug>/description.txt --frames-out out/qc_frames/<slug>`; run `npm run lint` if `src/` changed; read **every** extracted frame PNG (Intro, Hook, every scene variant, Epilogue, Closing) + thumbnail via `read_file`; verify zero broken dark wireframe boxes or flat cartoon SVGs; audit `attribution.json` vs `description.txt`; issue **`Confirmed / Approved`** only when all criteria score `>= 4`.
