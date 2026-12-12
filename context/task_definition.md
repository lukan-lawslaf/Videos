# Task Definition — VENOM YouTube Video & Shorts Production Harness

## 1. Channel Identity

- **Channel Name:** VENOM
- **YouTube Channel ID:** `UCRquK6Xy6VqLQuX5SJ2yzRg`
- **Primary Language & Register:** **Dramatic Conversational Hindi / Hinglish** (modeled on Dhruv Rathee and Shivanshu Agrawal — gripping storytelling, clear explanations, zero robotic textbook phrasing). Scripts write Hindi cleanly in Devanagari alongside natural English/global terms (`CIA`, `1968`, `₹15,000 करोड़`).
- **Rotating Content Pillars (rotate cleanly across `memory/history.json`):**
  1. **Curiosity, Science & Hidden Stories** (deep space anomalies, forgotten breakthroughs, biological/engineering marvels)
  2. **Dark History & True Mysteries** (unexplained historical events, declassified operations, forensic reconstructions)
  3. **AI, Future Tech & Cyber** (autonomous systems, exploits, silicon history, cryptographic breakthroughs)
  4. **Finance, Psychology & Geopolitics** (rags-to-riches empires, market crashes, cognitive traps, hidden supply chains)

---

## 2. Formats & Technical Targets

### A. YouTube Shorts (`VenomShort` — 9:16)
- **Resolution & FPS:** `1080 × 1920`, `30 fps` (or `60 fps`), H.264 `yuv420p` MP4, AAC `48 kHz` stereo.
- **Target Duration:** Strictly `< 60.0s` (sweet spot `30s–55s`).
- **Safe Zones:** Top `140 px` clear; bottom `420 px` (~22% height) clear; left/right `70 px` margins.
- **Structure (Zack D. Films clarity):** Frame-0 visual motion + immediate dramatic Hindi question/contrast (`135–155 WPM`) → every spoken sentence visually demonstrated in 3D / Nano Banana layered animation → seamless loop-back ending.

### B. Long-Form Videos (`VenomLongForm` — 16:9)
- **Resolution & FPS:** `1920 × 1080`, `30 fps`, H.264 `yuv420p` MP4, AAC `48 kHz` stereo.
- **Target Duration:** Confirmed at Gate 2 (e.g., `5m–10m` investigative documentary).
- **Custom Thumbnail:** `1920 × 1080` or `1280 × 720` PNG/JPG (`< 2 MB`), high-contrast movie-poster focal art (`image-generator` / Nano Banana + Remotion composite), max 2 visual elements, 0–3 bold words (never repeating title), empty bottom-right corner.
- **Structure (Dhruv Rathee / Shivanshu Agrawal arc):**
  - `0:00–0:30`: Non-spoiler mystery cold open (vivid moment + scale/stakes + open loop — **never spoil the ending**).
  - `3s VIDEO #N` Intro Bumper (`VenomVideoIntro` driven by `runNumber = len(history.runs) + 1`).
  - Numbered chapters at **`125–140 WPM`** (`--speed 0.96–1.00`) with breathing pauses (`0.5s–1.2s`) after reveals, visual shifts every `5–10s`, and macro chapter resets every `60–90s`.
  - **`PRODUCED BY TEAM VENOM` End-Screen (`closingStyle: "teamVenom"`) + Mandatory Spoken Hindi Like & Subscribe CTA**.

---

## 3. Adaptive Visual Direction + Consistent Bookends

- **Body Visuals (Topic-Driven):** Each production sets a bespoke `ArtDirection` profile + prioritizes photorealistic `image-generator` (Nano Banana) plates, relit Wikimedia photos, and PBR 3D (never flat cartoon SVGs or unlit wireframe cubes).
- **Intro Bumper (`VenomVideoIntro`):** Dynamic `VIDEO #N` bumper (`runNumber` from `memory/history.json`) with topic-matched `introBackdropSrc`.
- **Closing Sign-Off (`VenomClosingSignature`):** `teamVenom` monochrome end-screen using topic-matched `closingBackdropSrc` + spoken Hindi CTA (`closing_cta.wav`).

---

## 4. Default Voice & Audio Config (Fish Audio `s2.1-pro-free`)

- **Default Hindi Narrator (`rajnish`):** `06134e9a49cb4a36997b75402c8a0621` — Deep, calm, serious, authoritative Hindi documentary narration (`--speed 0.98`, `--pause-ms 220`).
- **Alternate Hindi Presets (strictly via `scripts/fish_tts.py` with `s2.1-pro-free`):**
  - `janam`: `2f4654989a3147b0a775db4f9a13ae74` — Expressive, dramatic Hindi biopic/thriller storytelling.
  - `prakash`: `0de8162a9e384545a0106046b57488a7` — Clear, energetic conversational Hindi (Shorts/explainers).
  - `dhvani`: `4bcf9c1ae4eb45dca3cd2a24eca87230` — Low, smooth, dark mystery narrator.
  - `bilingual`: `2e88923b8e4c4b49b9595397d7d6ccbc` — Smooth conversational Hindi + English mix.
- **English Presets (only when user requests English):** `adrian`, `guyzo`, `deep`, `slax`.
- **Mix Target:** `-14.0 LUFS` (±1.0 LU), True Peak `<= -1.0 dBTP` (via `scripts/master_loudness.py --tp -1.3`), smooth ramped music ducking in `AudioTrackLayer.tsx`.

---

## 5. Human-in-the-Loop Gates

| Gate | Owner | Prompt / Deliverable | Waits For |
| --- | --- | --- | --- |
| **Gate 1: Topic** | `@topic-scout` | Ranked `templates/topic_options.md` table (checked against `memory/history.json`) | User selects option # or provides custom topic |
| **Gate 2: Format & Length** | `@script-researcher` | Confirm `9:16 Short` vs `16:9 Video` + target duration | User confirms format & target duration |
| **Pass 1: Script QC** | `@checker` | Independent fact/pacing/non-spoiler/rubric audit (`templates/qa_report.md`) | `@checker` posts `Confirmed / Approved` |
| **Gate 2.5: Script Review** | Coordinator | Present Hindi `narration.txt`, hook, and title/thumbnail concept | User approves (`Go` / `Revise`) before rendering |
| **Pass 2: Render QC** | `@checker` | `qa_probe.py --props ... --description-file ...` + frame & thumbnail inspection | `@checker` posts `Confirmed / Approved` |
| **Gate 3: Publish** | Coordinator | Summary + QC frames/thumbnail + metadata (`description <= 4900` chars) + privacy | Explicit user approval before running `youtube_upload.py` |
