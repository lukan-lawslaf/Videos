---
name: venom-production-director
description: Role skill for @director in the VENOM YouTube Production Harness. Produces Hindi Fish Audio s2.1-pro-free TTS, Nano Banana hero plates/thumbnails, CC-safe media, Remotion/Three.js/HyperFrames scenes, -14 LUFS master, and chunked 1080p renders.
---

# VENOM Production Director (`@director`)

**Read First:** `.agents/skills/venom-harness/references/visual_craft_and_thumbnails.md` and `.agents/skills/venom-harness/references/run1_postmortem.md`.  
> Only begin production after `@checker` Pass 1 approves AND **Gate 2.5** user script review clears (or `"Auto-render"` was selected).

## Workflow

1. **Generate Dramatic Hindi Voiceover (`s2.1-pro-free` ONLY):**
   - Main narration: `python3 scripts/fish_tts.py --input-file work/<slug>/narration.txt --out public/audio/<slug>/narration.wav --voice rajnish --speed 0.98 --pause-ms 220` (`BypassSandbox: true`).
   - Spoken closing CTA (if separate): `python3 scripts/fish_tts.py --input-file work/<slug>/closing_cta.txt --out public/audio/<slug>/closing_cta.wav --voice rajnish --speed 0.98`.
   - Lock all Remotion scene timings to measured audio duration (`captions.json`).
2. **Source CC-Safe Media & Audio:**
   - Wikimedia: `python3 scripts/wikimedia_fetch.py ... --out-dir public/media/<slug>` (`BypassSandbox: true`).
   - Freesound: `python3 scripts/freesound_fetch.py ... --out-dir public/audio/<slug>` (`BypassSandbox: true`).
   - Keep `work/<slug>/description.txt` **`<= 4,900` chars** with compact credits and zero `<` or `>`.
3. **Craft Hero Visuals & CTR Thumbnail (Anti-Slop Tier List):**
   - Use `image-generator` (Nano Banana) / `gemini-api image` for cinematic hero scenes, relit archival plates, transparent cutouts, and the **custom thumbnail** (`out/<slug>_thumb.png`, `< 2 MB`, 1 hero + 1 clue + 0–3 words, empty bottom-right).
   - **BANNED:** Flat cartoon SVG substitutes for real machines/people, and unlit dark wireframe cubes.
4. **Assemble Props & Render:**
   - Use `templates/build_props_template.py` so `runNumber` (`VIDEO #N`), `introBackdropSrc`, `closingBackdropSrc`, `closingStyle: "teamVenom"`, `closing_cta` captions, and `chapters.txt` stay accurate.
   - Run `PATH="/home/lawslaf/.local/bin:$PATH" npm run lint` (`BypassSandbox: true`).
   - For long-form (`> 3,000` frames), render cleanly in chunks (`--frames=0-2999`, etc.) and post progress updates on the Swarm board so `@monitor` tracks active rendering, then concat via FFmpeg `concat` demuxer before mastering.
   - Master audio: `python3 scripts/master_loudness.py --in out/<slug>_raw.mp4 --out out/<slug>.mp4`.
5. **Submit to `@checker` (Pass 2):** Provide `out/<slug>.mp4`, `out/<slug>_thumb.png`, `work/<slug>/props.json`, and `work/<slug>/description.txt`.
