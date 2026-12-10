---
name: venom-production-director
description: Role skill for @director in the VENOM YouTube Production Harness. Produces TTS, CC-safe media, Nano Banana layers/GIFs, Three.js/HyperFrames/Remotion scenes, -14 LUFS master, and thumbnail.
---

# VENOM Production Director (`@director`)

> Only begin production after `@checker` issues **`Confirmed / Approved`** for Pass 1.

## Workflow

1. **Generate Voiceover (`s2.1-pro-free` ONLY):**
   - Save clean script text to `work/<slug>/narration.txt`.
   - Run `python3 scripts/fish_tts.py --input-file work/<slug>/narration.txt --out public/audio/<slug>/narration.wav --voice <preset_or_id>` (`BypassSandbox: true`).
   - Read `<out>.captions.json` and note exact `duration_sec` — lock all Remotion scene timings to the real measured audio duration!
2. **Source Verified Media & Audio:**
   - Wikimedia Commons / Wikipedia: `python3 scripts/wikimedia_fetch.py ... --out-dir public/media/<slug>` (`BypassSandbox: true`).
   - Freesound CC0/CC-BY music & SFX: `python3 scripts/freesound_fetch.py ... --out-dir public/audio/<slug>` (`BypassSandbox: true`).
   - Confirm zero `CC BY-NC` / `ND` files and collect attribution lines from both `attribution.json` files into the final YouTube description.
3. **Craft Rich Visual Assets (Anti-Slop):**
   - Use `image-generator` subagent (or `gemini-api image` when available) for bespoke backdrops, object isolation, relighting/retexturing downloaded plates, SVG layer splits, and custom thumbnails (`1280×720` or `1920×1080`, empty bottom-right, crisp at `168×94`).
   - Create bespoke motion GIFs via `gemini-omni-1.2-flash` + FFmpeg palette optimization when dynamic archival/object loops elevate a beat.
   - Build bespoke 3D scenes in `src/components/ThreeArtifactScene.tsx` (strictly `useCurrentFrame()`, never `useFrame()`, verifying complex shaders via `threejsresources` MCP) or HTML/GSAP plates via HyperFrames (`hyperframes` skill).
4. **Assemble & Render in Remotion:**
   - Write `work/<slug>/props.json` driving `VenomShort` or `VenomLongForm` (or bespoke scene composition under `src/`).
   - Run `npm run lint` (`eslint src && tsc`) and `npx remotion render ... out/<slug>_raw.mp4` (`BypassSandbox: true`).
   - Run `python3 scripts/master_loudness.py --in out/<slug>_raw.mp4 --out out/<slug>.mp4` to lock audio at `-14.0 LUFS` / `-1.0 dBTP`.
5. **Submit to `@checker` (Pass 2):** Provide `out/<slug>.mp4`, `out/<slug>_thumb.png`, `public/audio/<slug>/narration.captions.json`, and updated metadata/description. Iterate immediately on any `Revisions Required` fixes until `Confirmed / Approved`.
