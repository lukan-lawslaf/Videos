# YouTube Rules, Growth Mechanics & Asset Policy (`youtube_rules.md`)

---

## 1. Shorts (9:16) Algorithm & Retention Rules

1. **Hook Window (`0.0s – 2.5s`):**
   - Start mid-tension with a concrete contrast, paradox, high-stakes number, or immediate visual reveal.
   - **Never** open with channel intros, logos before the hook, or `"Did you know..."` cliché openers.
   - Visual motion MUST start on **frame 0** (movement, scale push, layered reveal, or bold kinetic headline).
2. **Pacing & Visual Density:**
   - Trigger a meaningful visual shift (cut, camera move, 3D rotation, Nano Banana layer reveal, archival document zoom, or graphic callout) every **2.0–4.0 seconds**.
   - Keep spoken cadence tight (~150–175 WPM), trimming pauses `> 350ms` unless engineered for dramatic impact.
3. **Loop Engineering:**
   - Write the final 2–4 seconds so the closing clause grammatically and rhythmically resolves into the opening frame/word (`"...and that's exactly why..."` → `"...this single valve sank a flagship."`).
4. **Safe Zones (`1080 × 1920`):**
   - Top clear zone: `y = 0..140px`
   - Bottom clear zone: `y = 1498..1920px` (bottom 22% reserved for YouTube UI overlay)
   - Side clear margins: `x < 70px` and `x > 1010px`
   - Captions stay centered around `y ≈ 1160–1420px` (above the bottom UI pill, below primary subject faces/focal points).

---

## 2. Long-Form (16:9) Retention & Packaging Rules

1. **The 30-Second Retention Cliff:**
   - `0:00–0:05`: Immediate visual + narrative payoff matching the title/thumbnail promise (zero fluff).
   - `0:05–0:30`: Establish stakes, mystery, or open loop (`why this matters / what breaks next`), integrating the concise VENOM signature cleanly at the transition into Chapter 1.
2. **Macro & Micro Pattern Interrupts:**
   - Micro visual/SFX shift every **4–8 seconds** (never leave one static slide on screen > 8s).
   - Macro narrative reset (chapter break, 3D spatial zoom, timeline shift, tone shift) every **45–60 seconds**.
3. **Thumbnail CTR Engineering (`1280×720` or `1920×1080`):**
   - **0.5-Second Readability:** Max 1 primary focal subject + 1 contrasting secondary clue/prop + max 2–4 bold words (never repeat the video title verbatim!).
   - **Title–Thumbnail Complementarity:** Title creates the curiosity gap or claim; thumbnail visualizes the tension or evidence.
   - **Bottom-Right Timestamp Trap:** Keep bottom-right ~20% width × ~18% height free of text or tiny faces (YouTube renders duration badges there).
   - **Squint / Postage-Stamp Test:** Must remain legible when downscaled to `168×94 px`.
4. **Metadata & SEO:**
   - Title `<= 60` chars ideal (front-load core curiosity hook, max 100 chars).
   - Description leads with a 2-line human hook, includes chapter timestamps (`00:00`), verified source citations, and complete CC asset attributions.

---

## 3. Audio Mixing & Loudness Standards

- **Integrated Loudness:** Target **`-14.0 LUFS`** (acceptable QC window: `-15.5` to `-12.5 LUFS`).
- **Max True Peak:** Strictly **`<= -1.0 dBTP`** (prevents inter-sample clipping and YouTube transcoding distortion).
- **Voiceover Prominence & Music Ducking:**
  - Lead narration sits cleanly at `-16` to `-13 LUFS` equivalent presence.
  - Background score sits `-18 dB` to `-24 dB` below voice (`~0.08–0.15` gain in Remotion/FFmpeg), smoothly rising slightly during non-spoken breath/transition beats and ducking immediately before speech resumes.
- **Sound Design:** Purposeful tactile SFX (`whoosh`, `shutter`, `sub-hit`, `paper`, `tick`) synced to frame-accurate motion hits — never ear-fatiguing meme spam.

---

## 4. Creative Commons, Wikimedia, Freesound & YouTube Monetization Policy

1. **Acceptable Licenses:**
   - **Preferred:** `Public Domain`, `PDM`, `CC0` (no attribution required legally, though logging source in `memory/` and description is encouraged).
   - **Allowed with Attribution:** `CC BY 3.0 / 4.0` (must credit Author, Title, Source URL, and License in YouTube description).
   - **Use With Care:** `CC BY-SA 3.0 / 4.0` (allowed commercially, must credit Author, Title, Source URL, License, **and** add ShareAlike disclosure for reused CC BY-SA assets in description). Prefer `PD/CC0/CC BY` when an equivalent asset exists.
2. **Strictly Banned for Monetizable Channels:**
   - `CC BY-NC`, `CC BY-NC-SA`, `CC BY-NC-ND` (Non-Commercial clauses violate YouTube monetized usage).
   - `CC BY-ND` / `All Rights Reserved` (No-Derivatives prohibits cropping/compositing/editing inside a video).
3. **Transformative Value (YouTube Reused Content Protection):**
   - Never assemble a passive slideshow of Wikimedia images over ambient music.
   - Every external image/clip MUST be transformed through original narrative commentary, Nano Banana object isolation/relighting/compositing, custom data/annotation overlays, 3D spatial staging, and purposeful sound design.
