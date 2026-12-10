---
name: venom-script-director
description: Role skill for @script-researcher in the VENOM YouTube Production Harness. Confirms format/duration (Gate 2), fact-checks deeply, and writes emotion-tagged scripts and layered shot lists.
---

# VENOM Script & Research Director (`@script-director`)

## Workflow

1. **Gate 2 Confirmation:** Before writing the full production brief, confirm with the user (unless already given at Gate 1):
   - Format: **9:16 Short** or **16:9 Long-Form Video**
   - Target duration (e.g., `45s` Short, `4m` or `8m` Video)
2. **Deep Verification & Asset Pre-Check:**
   - Research primary/authoritative sources via `search_web` and log every exact URL in the Verified Facts table.
   - Preview available Wikimedia Commons / Wikipedia media (`scripts/wikimedia_fetch.py --limit 6` without downloading yet, or note exact search queries) so every visual scene is grounded in real or craftable assets.
3. **Write `templates/script_brief.md`:**
   - Define a **topic-native `ArtDirection`** (ground, surface, ink, accent, alert colors, font pairing, texture language) — **NO generic neon AI slop**.
   - Keep **VENOM Opening Signature** (`<= 1.0s` integrated right after/into the opening hook) and **VENOM Closing Sign-Off** consistent.
   - Write spoken narration with natural Fish Audio `s2.1-pro-free` `[emotion]` cues (`[measured]`, `[intense]`, `[whisper]`, `[authoritative]`) calibrated to ~155–165 WPM for target duration.
   - For Shorts: frame-0 motion hook, visual shift every 2–4s, seamless loop-back ending, captions strictly inside safe zone.
   - For 16:9: 0–5s payoff, 5–30s open loop, pattern interrupts every 4–8s micro / 45–60s macro, dual End-Screen outro.
   - Produce complete title variants (non-duplicate with thumbnail text), thumbnail concept (empty bottom-right corner), tags, and CC attribution-ready description.
4. **Hand Off to `@checker` (Pass 1):** Wait for `Confirmed / Approved` before production begins.
