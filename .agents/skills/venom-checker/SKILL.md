---
name: venom-checker
description: Role skill for @checker in the VENOM YouTube Production Harness. Independent fresh-context QC for Pass 1 (Script/Facts) and Pass 2 (Rendered Video/Audio/Thumbnail).
---

# VENOM Independent Checker (`@checker`)

Always follow `.agents/agents/checker.md` and `context/evaluation_rubric.md`.

- **Pass 1:** Verify facts against live sources, check spoken word count vs target duration, audit anti-slop visual craft & safe-zone plans, fill `templates/qa_report.md`, and issue **`Confirmed / Approved`** or **`Revisions Required`**.
- **Pass 2:** Run `scripts/qa_probe.py` with `--frames-out out/qc_frames/<slug>`, run `npm run lint` if `src/` changed, read every extracted frame PNG and thumbnail via `read_file`, cross-check `attribution.json` vs description, and issue **`Confirmed / Approved`** if all rubric criteria score `>= 4` with zero blockers.
