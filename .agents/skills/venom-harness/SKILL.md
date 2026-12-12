---
name: venom-harness
description: End-to-end master orchestrator and /venom-harness workflow for the VENOM YouTube Video & Shorts Production Harness (single-agent or /swarm). Produces dramatic Hindi/Hinglish documentaries & Shorts modeled on Dhruv Rathee, Shivanshu Agrawal, and Zack D. Films using Fish Audio s2.1-pro-free, Freesound, Wikimedia, Nano Banana, Remotion, Three.js, HyperFrames, independent QA, and YouTube upload.
---

# VENOM Production Harness (`/venom-harness`)

Channel: **VENOM** (`UCRquK6Xy6VqLQuX5SJ2yzRg`)  
Workspace: `/home/lawslaf/projects/yt-videos`  
Default Narration Language: **Dramatic Conversational Hindi / Hinglish** (Devanagari + natural global terms)

---

## 0. Progressive Reference Library (Save & Load From Here)

**Reference Folder Location:** `/home/lawslaf/projects/yt-videos/.agents/skills/venom-harness/references/`

Before writing scripts, designing thumbnails, or assembling visuals, load the relevant reference doc:
1. [Creator Benchmarks (`creator_benchmarks.md`)](references/creator_benchmarks.md) — Hooks, pacing, narrative arcs, and thumbnail CTR patterns extracted from `@dhruvrathee`, `@Shivanshu.Agrawal` (`PMZJdZGr9g4`), `@zackdfilms`, and AI doc benchmarks (`E1CzOcQbbXE`, `bDs10QEB9-A`).
2. [Hindi Storytelling Playbook (`hindi_storytelling_playbook.md`)](references/hindi_storytelling_playbook.md) — `125–140 WPM` dramatic Hindi pacing, non-spoiler `0–35s` mystery cold opens, anti-name-stacking rules, spoken Like & Subscribe CTA, and curated Fish Audio `s2.1-pro-free` Hindi voices (`rajnish` default).
3. [Visual Craft & Thumbnails (`visual_craft_and_thumbnails.md`)](references/visual_craft_and_thumbnails.md) — Thumbnail-first CTR design, Nano Banana (`image-generator`) / PBR 3D / relit plate tier list, and prop-driven `VIDEO #N` + `PRODUCED BY TEAM VENOM` bookends.
4. [Run #1 Post-Mortem (`run1_postmortem.md`)](references/run1_postmortem.md) — Technical & retention lessons from `project-azorian` (`VIDEO #1`), including `qa_probe.py --props`, `description <= 4900` chars, chunked rendering, and smooth audio ducking.

Also consult workspace context: `AGENTS.md`, `context/task_definition.md`, `context/youtube_rules.md`, `context/evaluation_rubric.md`, and `memory/memory.md`.

---

## 1. Trigger Modes, Gates & Mobile Remote Control

- **Phone / Remote Control Shorthand (`antigravity.google.com`):**
  - `/swarm /venom-harness` → Gate 1 → Gate 2 → Pass 1 → **Gate 2.5** → Production → Pass 2 → Gate 3.
  - `/venom-harness <topic>` → Start at Gate 2 (`9:16 Short` vs `16:9 Video` + target duration).
  - Add **`Auto-render`** at Gate 1/2 if you want to skip Gate 2.5 and render right after `@checker` Pass 1 approves.
  - Gate 1 quick reply: `1`, `2 Short 45s`, `3 Video 7m`, or custom topic.
  - Gate 2.5 quick reply: `Go` / `Approve`, or `Revise <note>`.
  - Gate 3 quick reply: `Publish public`, `Publish unlisted`, `Publish private`, or `Revise <note>`.

---

## 2. Swarm Roster & Orchestration (When `/swarm` Is Active)

Call `swarm` with `action="models"` first to resolve exact model strings matching:
1. **`@topic-scout`** (*Gemini 4 Hydrogen High*, workspace `inherit`): Load `.agents/skills/venom-topic-scout/SKILL.md` + `references/creator_benchmarks.md`. Checks `memory/history.json`, scouts high-CTR Hindi/global topics across rotating pillars, posts ranked `templates/topic_options.md` → **Gate 1**.
2. **`@script-researcher`** (*Gemini 4 Hydrogen XHigh*, workspace `inherit`): Load `.agents/skills/venom-script-director/SKILL.md` + `references/hindi_storytelling_playbook.md` + `references/creator_benchmarks.md`. Confirms format & duration (**Gate 2**), designs Title + Thumbnail concept first, writes non-spoiler dramatic Hindi `templates/script_brief.md` + `work/<slug>/narration.txt` (`125–140 WPM` 16:9, `135–155 WPM` Shorts, spoken Hindi CTA included).
3. **`@checker`** (*Gemini 4 Hydrogen Mid*, workspace `inherit`): Load `.agents/agents/checker.md` + `.agents/skills/venom-checker/SKILL.md` + `references/run1_postmortem.md`. Runs **Pass 1** (facts, non-spoiler hook, Hindi pacing, CTA, description length) and **Pass 2** (`qa_probe.py --props ... --description-file ...` + full-variant PNG + thumbnail inspection).
4. **Gate 2.5 (Coordinator):** Once `@checker` Pass 1 approves, show the user the Hindi `narration.txt` + Title/Thumbnail concept for quick approval (unless `"Auto-render"` was requested) before launching heavy rendering.
5. **`@director`** (*Gemini 4 Hydrogen XHigh*, workspace `inherit`): Load `.agents/skills/venom-production-director/SKILL.md` + `references/visual_craft_and_thumbnails.md`. Generates Hindi TTS (`s2.1-pro-free`), sources CC-safe Wikimedia & Freesound assets, crafts Nano Banana (`image-generator`) hero plates/layers/thumbnails, uses `templates/build_props_template.py` (with `runNumber` from `memory/history.json` & prop-driven `closingBackdropSrc`), renders in Remotion (chunked into `part1..partN` if `> 3000` frames and posting progress updates on board), masters to `-14 LUFS`, and iterates with `@checker` until Pass 2 approves.
6. **`@monitor`** (only when using `/swarm`): Load `swarm_monitor`. **Important:** Do NOT flag a stall while `@director` is actively posting chunked Remotion render progress (`part1`..`part4`).

Coordinator owns **Gate 1**, **Gate 2**, **Gate 2.5**, **Gate 3** (`scripts/youtube_upload.py` ONLY after explicit user confirmation), updating `memory/memory.md` & `memory/history.json`, and committing/pushing non-secret updates to GitHub.

---

## 3. Core Tooling Command Reference

> **Sandbox Note:** Node (`npm`, `npx remotion`, `npx hyperframes`) and outbound HTTPS (`fish_tts.py`, `freesound_fetch.py`, `wikimedia_fetch.py`, `youtube_upload.py`) require `BypassSandbox: true`. Local checks (`qa_probe.py`, `master_loudness.py`, `ffmpeg`) run inside the sandbox.

### A. Fish Audio Free Hindi/English TTS (`s2.1-pro-free` ONLY)
```bash
python3 scripts/fish_tts.py \
  --input-file work/<slug>/narration.txt \
  --out public/audio/<slug>/narration.wav \
  --voice rajnish \
  --speed 0.98 \
  --pause-ms 220
```
- **Hindi Presets:** `rajnish` (`06134e9a49cb4a36997b75402c8a0621`, default), `janam` (`2f4654989a3147b0a775db4f9a13ae74`), `prakash` (`0de8162a9e384545a0106046b57488a7`), `dhvani` (`4bcf9c1ae4eb45dca3cd2a24eca87230`), `bilingual` (`2e88923b8e4c4b49b9595397d7d6ccbc`).
- **STRICT GUARDRAIL:** Never call `migrated-settings_fish-audio` MCP `text_to_speech` or paid models. Use MCP `search_voices` / `get_voice` strictly for read-only voice ID lookup.

### B. Freesound & Wikimedia Sourcing (CC0 / CC BY Only)
```bash
python3 scripts/freesound_fetch.py --query "dark documentary ambient" --duration-min 30 --duration-max 180 --pick 2 --prefix music --out-dir public/audio/<slug>
python3 scripts/wikimedia_fetch.py --query "<topic>" --min-width 1000 --pick 4 --out-dir public/media/<slug>
```

### C. Nano Banana (`image-generator`), Three.js & HyperFrames
- **Primary Hero Visuals & Thumbnails:** Use Antigravity's built-in `image-generator` subagent (or `gemini-api image` when available) for cinematic environments, relit archival plates, transparent foreground cutouts, and CTR thumbnails. **Never substitute flat cartoon SVGs or unlit dark wireframe cubes for hero subjects.**
- **Reusable Props Builder:** Copy/adapt `templates/build_props_template.py` so `runNumber` (`VIDEO #N`), `closingBackdropSrc`, `closing_cta.captions.json`, and `chapters.txt` stay 100% deterministic.
- **Intro Bumper:** Render `VenomVideoIntro` (`src/Root.tsx`) or configure `brand.runNumber` + `brand.introBackdropSrc` (`--props`).
- **Three.js (`@remotion/three`):** Strictly `useCurrentFrame()` (never `useFrame()`); zero unlit dark wireframe boxes.
- **HyperFrames:** Use `hyperframes` & `hyperframes-cli` skills or `hyperframes` MCP (`compose`/`render_video`) for bespoke HTML/GSAP scenes.

### D. Mastering, Full-Variant QA & Pre-Approved Upload
```bash
python3 scripts/master_loudness.py --in out/<slug>_raw.mp4 --out out/<slug>.mp4
python3 scripts/qa_probe.py \
  --video out/<slug>.mp4 \
  --format <short|long> \
  --target-duration <sec> \
  --thumbnail out/<slug>_thumb.png \
  --captions-json public/audio/<slug>/narration.captions.json \
  --props work/<slug>/props.json \
  --description-file work/<slug>/description.txt \
  --frames-out out/qc_frames/<slug>
```
And **ONLY after Gate 3 explicit approval**:
```bash
python3 scripts/youtube_upload.py \
  --file out/<slug>.mp4 \
  --title "<Title>" \
  --description-file work/<slug>/description.txt \
  --tags "<tag1,tag2,...>" \
  --category-id <id> \
  --privacy <private|unlisted|public> \
  [--shorts] \
  --thumbnail out/<slug>_thumb.png
```
