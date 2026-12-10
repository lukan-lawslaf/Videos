# Task Definition — VENOM YouTube Video & Shorts Production Harness

## 1. Channel Identity

- **Channel Name:** VENOM
- **YouTube Channel ID:** `UCRquK6Xy6VqLQuX5SJ2yzRg`
- **Brand Positioning:** High-craft, cinema-grade visual storytelling & deep curiosity edutainment that treats every video like a bespoke mini-film rather than templated AI content.
- **Rotating Content Pillars (keep rotating across pillars in `memory/history.json`):**
  1. **Curiosity, Science & Hidden Stories** (deep space anomalies, forgotten breakthroughs, biological/engineering marvels)
  2. **Dark History & True Mysteries** (unexplained historical events, declassified operations, forensic reconstructions)
  3. **AI, Future Tech & Cyber** (autonomous systems, exploits, silicon history, cryptographic breakthroughs)
  4. **Finance, Psychology & Geopolitics** (market crashes, cognitive traps, maritime chokepoints, hidden supply chains)

---

## 2. Formats & Technical Targets

### A. YouTube Shorts (`VenomShort` — 9:16)
- **Resolution & FPS:** `1080 × 1920`, `30 fps` (or `60 fps` for high-motion 3D/kinetic runs), H.264 `yuv420p` MP4, AAC `48 kHz` stereo.
- **Target Duration:** Strictly `< 60.0s` (sweet spot `25s–55s` unless user specifies otherwise).
- **Safe Zones:**
  - Top `140 px` clear of critical text/overlays (status bar, camera notch, Shorts top controls).
  - Bottom `420 px` (~22% height) clear of captions and vital graphics (YouTube Shorts channel handle, audio pill, Subscribe button, caption UI).
  - Outer `70 px` left/right clear margin.
- **Structure:** Immediate 0–2.5s visual + spoken hook → brief VENOM opening sting (`0.6s–0.9s` overlaid seamlessly without breaking hook momentum) → escalating evidence beats with pattern interrupts every 3–5s → sharp payoff + VENOM closing signature engineered for a **seamless loop** back to frame 0.

### B. Long-Form Videos (`VenomLongForm` — 16:9)
- **Resolution & FPS:** `1920 × 1080`, `30 fps`, H.264 `yuv420p` MP4, AAC `48 kHz` stereo.
- **Target Duration:** Confirmed per video at Gate 2 (e.g., `3m–5m` mini-doc or `8m–14m` deep dive).
- **Custom Thumbnail:** `1280 × 720` or `1920 × 1080` PNG/JPG (`< 2 MB`), high-contrast focal composition, max 2 primary visual elements, bottom-right duration badge area kept clear.
- **Structure:** `0:00–0:05` visual payoff/premise hook → `0:05–0:30` stakes & open loop + integrated VENOM cold-open emblem → numbered/titled chapters with visual shifts every 4–8s and macro pattern resets every 45–60s → resolution → consistent VENOM Closing Sign-Off (`8s–20s` end-screen compatible layout with Next Video & Subscribe zones).

---

## 3. Adaptive Visual Direction + Consistent Bookends

- **Body Visuals (Topic-Driven):** Each script defines an explicit `ArtDirection` profile matching its domain (palette, paper/film/metal texture, font pairing, 3D materials, camera motion). No recycled "neon AI glow" defaults.
- **Opening Signature (`VenomOpeningSignature`):** Shared geometric monolith / razor-line VENOM badge + signature subtle sub-bass/metallic hit (`<= 1.0s`) placed at the hook-to-thesis beat so every video feels unmistakably VENOM without sacrificing the first 2 seconds.
- **Closing Signature (`VenomClosingSignature`):** Shared minimal VENOM end-mark & tactile closing cue (loop-bridge prompt on Shorts; dual-card End-Screen frame on 16:9).

---

## 4. Default Voice & Audio Config (Fish Audio `s2.1-pro-free`)

- **Default Narrator Voice (`adrian`):** `bf322df2096a46f18c579d0baa36f41d` — *Adrian* (Fish Official: deep, measured, serious, dramatic storytelling).
- **Alternate Curated Presets (all executed via `scripts/fish_tts.py` with `s2.1-pro-free`):**
  - `guyzo`: `8ec9973300874562962bbcb300f82213` — Deep, authoritative, expressive, energetic narrative.
  - `deep`: `bb742915b1fa41b389a850b11efae0c8` — Smooth, calm, deep documentary narration.
  - `slax`: `c5f56a6cc2ec4fa8920cb4c5889a3fb7` — Crisp, measured, clear educational explainer.
- **Caption Sync Strategy:** Chunked Fish Audio `s2.1-pro-free` generation + FFmpeg `ffprobe` / `silencedetect` duration alignment into `@remotion/captions` JSON + `.srt` (zero extra paid ASR APIs required).
- **Mix Target:** Integrated `-14.0 LUFS` (±1.0 LU tolerance), True Peak `<= -1.0 dBTP`, music ducked `-18 dB` to `-24 dB` under active voiceover.

---

## 5. Human-in-the-Loop Gates

| Gate | Owner | Prompt / Deliverable | Waits For |
| --- | --- | --- | --- |
| **Gate 1: Topic** | `@topic-scout` | Ranked `templates/topic_options.md` table (checked against `memory/history.json`) | User selects option # or provides custom topic |
| **Gate 2: Format & Length** | `@script-researcher` | Confirm `9:16 Short` vs `16:9 Video` + target duration | User confirms format & target duration |
| **Pass 1: Script QC** | `@checker` | Independent fact/timing/rubric audit (`templates/qa_report.md`) | `@checker` posts `Confirmed / Approved` |
| **Pass 2: Render QC** | `@checker` | `qa_probe.py` + frame/thumbnail/audio inspection | `@checker` posts `Confirmed / Approved` |
| **Gate 3: Publish** | Coordinator | Summary + QC frame/thumbnail links + metadata + privacy | Explicit user approval before running `youtube_upload.py` |
