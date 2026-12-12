# Visual Craft, Nano Banana Pipeline & CTR Thumbnail Guide (`visual_craft_and_thumbnails.md`)

**Location:** `.agents/skills/venom-harness/references/visual_craft_and_thumbnails.md`

---

## 1. Why Packaging & Visual Craft Drive Views (Fixing Run #1's 16-View Bottleneck)

Great editing cannot save a video people don't click—or click away from in 15 seconds. Every VENOM production must treat **Thumbnail + Title + First 30s Visuals** as one unified product:

1. **Design Thumbnail + Title *Together* Before Rendering:**
   - **Title (`<= 60 chars` ideal):** Must trigger a curiosity gap in the viewer's native Hindi/Hinglish or clean global feed (`"₹32,000 करोड़ का CIA का वो गुप्त मिशन जो समंदर में टूट गया"` or `"How One Secret Claw Nearly Started WW3"` — choose language matching video audio so audience expectation matches 100%!).
   - **Thumbnail (`1920×1080` or `1280×720`):**
     - **1 Hero Subject + 1 Tension Clue** (never 5 small elements).
     - **0–3 Giant Words Max** (high-contrast cream/amber/white on deep shadow), **never** repeating words from the video title.
     - **Bottom-Right 22% × 20% Empty** (YouTube duration pill covers it).
     - **Squint Test (`168×94 px`):** Must read instantly at mobile feed size.

---

## 2. Visual Hierarchy — Rejecting Flat SVGs & Wireframe Placeholders

In Run #1, a flat 2D SVG claw (`ClementineClaw.tsx`) and unlit dark `threeStage` wireframe boxes hurt immersion until manually replaced. Enforce this strict visual tier list:

1. **Tier 1 — Photorealistic / Cinematic Nano Banana (`image-generator`) & Relit Archival Plates (Preferred for Hero Objects & Environments):**
   - Use Antigravity's `image-generator` subagent (or `gemini-api image` when available) to:
     - Generate period-authentic dramatic scenes (e.g., misty 1960s Bombay docks, abyssal ocean crane, dimly lit war room).
     - Relight/retexture downloaded Wikimedia Commons photos so every frame shares cohesive filmic contrast and color grading.
     - Generate isolated hero cutouts (`--background transparent`) for multi-plane `nanoLayers` parallax.
2. **Tier 2 — Textured PBR 3D (`@remotion/three` `<ThreeCanvas>`) & HyperFrames:**
   - Only use 3D when genuine spatial motion explains mechanics (like a rotating orbital trajectory or textured PBR mechanical assembly with `PMREMGenerator` / studio rim lights).
   - **NEVER** render untextured dark solid boxes wrapped in wireframe outlines!
3. **Tier 3 — Bespoke Editorial Data Plates & Highlighted Documents (`kineticData` / `archivalPlate`):**
   - Newspaper clippings, declassified memos with animated amber highlight sweeps, crisp map routes, and restrained architectural typography.

---

## 3. Consistent Channel Bookends (Prop-Driven Across All Runs)

- **3-Second Numbered Intro Bumper (`VideoIntroPlate`):**
  - Automatically reads `runNumber = len(history.runs) + 1` → renders **`VIDEO #2`**, **`VIDEO #3`**, etc.
  - Uses topic-appropriate `backdropSrc` passed via props (never hardcoded to an earlier episode!).
  - Positioned cleanly after the 25–30s non-spoiler mystery cold open (or at frame 0 if user explicitly requests an intro bumper first, keeping it `<= 3.0s`).
- **Closing End-Screen (`VenomClosingSignature`, `closingStyle: "teamVenom"`):**
  - Uses prop-driven `closingBackdropSrc` (desaturated high-contrast archival plate of the current episode's hero subject) behind centered **`PRODUCED BY TEAM VENOM`**, leaving upper-left & upper-right pockets clear for YouTube End-Screen cards while the spoken Hindi CTA plays cleanly.
