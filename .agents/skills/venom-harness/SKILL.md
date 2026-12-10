---
name: venom-harness
description: End-to-end master orchestrator and /venom-harness workflow for the VENOM YouTube Video & Shorts Production Harness (single-agent or /swarm). Covers topic scouting, research/scripting, Fish Audio s2.1-pro-free TTS, Freesound & Wikimedia sourcing, Nano Banana image/layer/GIF crafting, Remotion/Three.js/HyperFrames rendering, independent QA, and YouTube upload.
---

# VENOM Production Harness (`/venom-harness`)

Channel: **VENOM** (`UCRquK6Xy6VqLQuX5SJ2yzRg`)  
Workspace: `/home/lawslaf/projects/yt-videos`  
Required Context: Read `AGENTS.md`, `context/task_definition.md`, `context/youtube_rules.md`, `context/evaluation_rubric.md`, and `memory/memory.md`.

---

## 1. Trigger Modes & Mobile Remote Control

This skill runs cleanly in either **Swarm mode** (`/swarm /venom-harness`) or **Single-Agent mode** (`/venom-harness <optional topic>`):

- **Phone / Remote Control Shorthand (`antigravity.google.com`):**
  - `/swarm /venom-harness` → Run full Swarm discovery → Gate 1 → Gate 2 → Pass 1 → Production → Pass 2 → Gate 3.
  - `/venom-harness <topic>` → Skip Gate 1 and start directly at Gate 2 (confirm `9:16 Short` vs `16:9 Video` + target duration).
  - Gate 1 quick reply: `1`, `2 Short 45s`, `3 Video 8m`, or custom topic.
  - Gate 3 quick reply: `Publish public`, `Publish unlisted`, `Publish private`, or `Revise <note>`.
- **Optional Daily `/automation` Schedule:** Once your first manual run passes Gate 3, use `/automation` to schedule a recurring morning run (e.g. `0 9 * * *`) executing `/venom-harness` up to Gate 1 (so topic pitches arrive on your phone every morning without spending render quota until you pick one).

---

## 2. Swarm Roster & Orchestration (When `/swarm` Is Active)

First call `swarm` with `action="models"` to resolve exact model strings matching:
1. **`@topic-scout`** (*Gemini 4 Hydrogen High*, workspace `inherit`): Load `.agents/skills/venom-topic-scout/SKILL.md`. Reads `memory/history.json`, scouts trending/evergreen topics across rotating pillars, posts ranked `templates/topic_options.md` → **waits for Gate 1 user choice**.
2. **`@script-researcher`** (*Gemini 4 Hydrogen XHigh*, workspace `inherit`): Load `.agents/skills/venom-script-director/SKILL.md`. Confirms **16:9 Video vs 9:16 Short + target duration (Gate 2)**, conducts deep source verification, writes `templates/script_brief.md` with Fish Audio `[emotion]` tags and bespoke anti-slop visual direction.
3. **`@checker`** (*Gemini 4 Hydrogen Mid*, workspace `inherit`): Load `.agents/agents/checker.md` and `.agents/skills/venom-checker/SKILL.md`. Runs **Pass 1** (Script/Fact/Timing QC) and **Pass 2** (Video/Audio/Frame/Thumbnail QC via `scripts/qa_probe.py`). Issues `Confirmed / Approved` or exact fixes (`Revisions Required`).
4. **`@director`** (*Gemini 4 Hydrogen XHigh*, workspace `inherit`): Load `.agents/skills/venom-production-director/SKILL.md`. Unlocks only after `@checker` approves Pass 1. Sources CC-safe media, creates Nano Banana layers/edits/GIFs, generates Fish Audio `s2.1-pro-free` TTS, mixes Freesound music/SFX, builds Remotion / Three.js / HyperFrames scenes, masters `-14 LUFS`, renders thumbnail, iterates with `@checker` until Pass 2 approves.
5. **`@monitor`** (only when using `/swarm`): Load `swarm_monitor` skill if briefed as watchdog.

Coordinator owns **Gate 1**, **Gate 2**, **Gate 3** (human review + `scripts/youtube_upload.py` ONLY after explicit user approval), updating `memory/memory.md` & `memory/history.json`, and committing/pushing non-secret updates to GitHub.

---

## 3. Core Tooling Command Reference

> **Sandbox Note:** Commands using Node (`npm`, `npx remotion`, `npx hyperframes`) or outbound HTTPS (`fish_tts.py`, `freesound_fetch.py`, `wikimedia_fetch.py`, `youtube_upload.py`) require `BypassSandbox: true`. Local checks (`qa_probe.py`, `master_loudness.py`, `ffmpeg`) work inside the sandbox.

### A. Fish Audio Free TTS (`s2.1-pro-free` ONLY)
```bash
python3 scripts/fish_tts.py \
  --input-file work/<slug>/narration.txt \
  --out public/audio/<slug>/narration.wav \
  --voice adrian \
  --speed 1.03
```
- **STRICT GUARDRAIL:** Never call `migrated-settings_fish-audio` MCP `text_to_speech` or paid models (`s2.1-pro`, `s3-pro`, `drama-3`). Use MCP `search_voices` / `get_voice` strictly for read-only voice ID lookup.
- Emits `<out>.wav`, `<out>.srt`, and `<out_stem>.captions.json` (`@remotion/captions` format).

### B. Freesound SFX & Music (CC0 / CC BY Only)
```bash
python3 scripts/freesound_fetch.py \
  --query "cinematic dark ambient drone" \
  --duration-min 25 --duration-max 180 \
  --pick 2 --prefix music --out-dir public/audio/<slug>
```
- Automatically skips `CC BY-NC` / `ND` and records credits to `public/audio/<slug>/attribution.json`.

### C. Wikipedia & Wikimedia Commons Media
```bash
python3 scripts/wikimedia_fetch.py \
  --query "<topic subject>" --min-width 1000 --pick 4 \
  --out-dir public/media/<slug>
```
- Supports `--wiki-page "<Article_Title>"` for exact article figures. Automatically records licenses & credits to `public/media/<slug>/attribution.json`.

### D. Nano Banana Image Gen, Object Editing, SVG Layering & GIFs
- **Built-in `image-generator` subagent:** Generate bespoke editorial backdrops, relit plates, or edit downloaded Wikimedia references cleanly into `public/media/<slug>/`.
- **When `gemini-api` CLI (`gemini-api-cli` skill) is configured:**
  - Transparent object/SVG layering: `gemini-api image "<prompt>" -m gemini-nano-banana-3 --background transparent --task svg_layering --out public/media/<slug>/layer.png`
  - Object-aware relighting/editing: `gemini-api image "<edit instruction>" -i public/media/<slug>/src.jpg -m gemini-nano-banana-3 --out public/media/<slug>/relit.jpg`
  - Upscale: `gemini-api image "upscale crisp archival detail" -i in.png -m gemini-nano-banana-3 --task upscale --out out.png`
  - Animated GIFs: generate short loop via `gemini-omni-1.2-flash` (`gemini-api video ...`) and convert to crisp palette-optimized GIF via FFmpeg (`palettegen`/`paletteuse`) for `<AnimatedImage>` in Remotion!

### E. Remotion + Three.js + HyperFrames
- **Remotion (`4.0.549`):** `VenomShort` (`1080×1920`, `src/compositions/VenomShort.tsx`) and `VenomLongForm` (`1920×1080`, `src/compositions/VenomLongForm.tsx`).
  - Lint: `PATH="/home/lawslaf/.local/bin:$PATH" npm run lint`
  - Render: `PATH="/home/lawslaf/.local/bin:$PATH" npx remotion render src/index.ts <VenomShort|VenomLongForm> out/<slug>_raw.mp4 --props=work/<slug>/props.json`
  - Still/Thumbnail: `PATH="/home/lawslaf/.local/bin:$PATH" npx remotion still src/index.ts <CompId> out/<slug>_thumb.png --frame=0` (or bespoke thumbnail component/image-generator asset).
- **Three.js (`@remotion/three`):** Always render inside `<ThreeCanvas width={width} height={height}>` and drive ALL motion via `useCurrentFrame()` (NEVER `useFrame()`). Consult `threejsresources` MCP (`threejs_search_guides`, `threejs_convert_glsl_to_tsl`) for verified shaders/WebGPU/R3F patterns.
- **HyperFrames:** Read `hyperframes` & `hyperframes-cli` skills for bespoke HTML/GSAP scenes (`npx hyperframes render --quality delivery -o ...` or hosted `hyperframes` MCP `compose`/`render_video`), then embed rendered clips cleanly inside Remotion `<Video>` or deliver directly if requested.

### F. Loudness Mastering & Deterministic QA
```bash
python3 scripts/master_loudness.py --in out/<slug>_raw.mp4 --out out/<slug>.mp4
python3 scripts/qa_probe.py --video out/<slug>.mp4 --format <short|long> --target-duration <sec> --thumbnail out/<slug>_thumb.png --captions-json public/audio/<slug>/narration.captions.json --frames-out out/qc_frames/<slug>
```

### G. Pre-Approved YouTube Upload (Gate 3 ONLY)
```bash
python3 scripts/youtube_upload.py \
  --file out/<slug>.mp4 \
  --title "<Title>" \
  --description "<Description + CC Attributions>" \
  --tags "<tag1,tag2,...>" \
  --category-id <id> \
  --privacy <private|unlisted|public> \
  [--shorts] \
  --thumbnail out/<slug>_thumb.png
```
- **NEVER run without explicit user confirmation after Gate 3 presentation.**
- After upload: update `memory/memory.md` and `memory/history.json`, and commit/push non-secret files cleanly.
