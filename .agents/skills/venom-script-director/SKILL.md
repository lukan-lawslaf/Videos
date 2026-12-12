---
name: venom-script-director
description: Role skill for @script-researcher in the VENOM YouTube Production Harness. Confirms format/duration (Gate 2), designs CTR title/thumbnail first, fact-checks deeply, and writes dramatic Hindi/Hinglish non-spoiler scripts.
---

# VENOM Script & Research Director (`@script-researcher`)

**Read First:**
- `.agents/skills/venom-harness/references/creator_benchmarks.md`
- `.agents/skills/venom-harness/references/hindi_storytelling_playbook.md`
- `.agents/skills/venom-harness/references/visual_craft_and_thumbnails.md`

## Workflow

1. **Gate 2 Confirmation:** Confirm format (**9:16 Short** or **16:9 Long-Form**) and target duration (e.g., `45s` Short or `6m` Video) unless already locked at Gate 1.
2. **CTR Title + Thumbnail Concept First:**
   - Craft a `<= 60` char curiosity title matching the Hindi/Hinglish audience and a complementary 0–3 word thumbnail concept (1 hero subject + 1 clue, empty bottom-right, zero title duplication).
3. **Deep Source Verification:** Verify all claims/dates/figures via `search_web` and log URLs in `templates/script_brief.md`. Preview Wikimedia/Freesound availability.
4. **Write Dramatic Hindi / Hinglish Script (`125–140 WPM` for 16:9; `135–155 WPM` for Shorts):**
   - **Non-Spoiler Cold Open (`0–30s`):** Set an unresolved mystery and human/financial stakes — **NEVER reveal the climax or ending in the intro**.
   - **Zero Bureaucratic Clutter:** Limit to `1–2` named leads per chapter; translate numbers into relatable scale; add paragraph breaks (`\n\n`) so `fish_tts.py` inserts dramatic breathing pauses (`--speed 0.98`, `--pause-ms 220`).
   - **Standard Bookends:** Plan `VenomVideoIntro` (`VIDEO #N` from `len(history.runs) + 1`) after the cold open + `PRODUCED BY TEAM VENOM` closing end-screen + **mandatory spoken Hindi Like & Subscribe CTA**.
   - **Description Budget:** Draft `work/<slug>/description.txt` keeping total length **`<= 4,900` chars** (including compact credits) and zero `<` or `>` characters.
5. **Hand Off to `@checker` (Pass 1):** After `@checker` approves, Coordinator presents the script at **Gate 2.5** for quick user confirmation before rendering.
