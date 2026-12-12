# YouTube Rules, Growth Mechanics & Asset Policy (`youtube_rules.md`)

Reference library: `.agents/skills/venom-harness/references/creator_benchmarks.md`, `hindi_storytelling_playbook.md`, `visual_craft_and_thumbnails.md`, and `run1_postmortem.md`.

---

## 1. Shorts (9:16) Algorithm & Retention Rules (Zack D. Films Standard)

1. **Hook Window (`0.0s – 2.5s`):**
   - Open mid-tension with a visceral Hindi question, paradox, or visual contrast (`"क्या होगा अगर..."` / `"इस एक गलती ने..."`).
   - **Never** open with channel intros, logos before the hook, or `"क्या आप जानते हैं..."` clichés.
   - Visual motion MUST start on **frame 0**.
2. **Visual-First Pacing:**
   - Every spoken sentence is **visually demonstrated** via 3D / Nano Banana layered animation / cutaways—never flat wallpaper.
   - Spoken cadence **`135–155 WPM`** (`--speed 1.00–1.04`) with crisp visual transitions every **2.5–4.5s**.
3. **Loop Engineering:**
   - Final 2–4s resolves grammatically/rhythmically into frame 0 for >100% average view duration.
4. **Safe Zones (`1080 × 1920`):**
   - Top clear zone: `y = 0..140px`; Bottom clear zone: `y = 1498..1920px` (bottom 22% clear); Left/right `70 px` margins.

---

## 2. Long-Form (16:9) Retention & Packaging Rules (Dhruv Rathee / Shivanshu Agrawal Standard)

1. **The Non-Spoiler Cold Open (`0:00–0:32`):**
   - `0:00–0:06`: Vivid human/cinematic moment + scale anchor matching the thumbnail/title.
   - `0:06–0:30`: Raise stakes and open the central mystery (**STRICT BAN on spoiling the climax or ending in the intro!**).
   - Transition cleanly into the **3-second `VIDEO #N` Intro Bumper** (`VenomVideoIntro`).
2. **Storytelling Pacing & Clarity (`125–140 WPM`):**
   - Write dramatic conversational Hindi (`--speed 0.96–1.00`, `--pause-ms 220`), giving revelations `0.5s–1.2s` to breathe.
   - Avoid bureaucratic name-stacking (`<= 1–2` key human leads per chapter); convert dry numbers into relatable scale.
   - Micro visual/camera shift every **5–10 seconds** (never a static unmoving slide > 10s); macro chapter reset every **60–90 seconds**.
3. **Thumbnail CTR Engineering (`1920×1080` or `1280×720`):**
   - **0.5-Second Readability:** Max 1 primary focal subject + 1 contrasting clue + 0–3 giant bold words (**never repeat the video title verbatim**).
   - **Movie-Poster Lighting:** Use `image-generator` (Nano Banana) hero art or relit archival composites—never flat vector cartoons.
   - **Bottom-Right Timestamp Trap:** Keep bottom-right `22% × 20%` clear of text/faces.
   - **Squint Test:** Readable at `168×94 px`.
4. **Metadata & API Safety:**
   - Title `<= 60` chars ideal (curiosity gap matching Hindi/Hinglish audience).
   - Description MUST stay **`<= 4,900` chars** (YouTube Data API v3 rejects `> 5,000` with `400 invalidDescription`), contain zero `<` or `>` characters, lead with a 2-line hook, include `00:00` chapters, sources, and compact CC attributions.
5. **Mandatory Spoken Closing CTA:**
   - Final beat pairs **`PRODUCED BY TEAM VENOM`** end-screen (`closingStyle: "teamVenom"`) with a warm, authoritative **spoken Hindi Like & Subscribe CTA**.

---

## 3. Audio Mixing & Loudness Standards

- **Integrated Loudness:** Target **`-14.0 LUFS`** (QC pass window: `-15.5` to `-12.5 LUFS`).
- **Max True Peak:** Strictly **`<= -1.0 dBTP`** (master via `scripts/master_loudness.py --tp -1.3`).
- **Smooth Music Ducking:** `AudioTrackLayer.tsx` uses a smooth `280ms` attack / `460ms` release envelope (never abrupt binary gain jumps).
- **Sound Design:** Purposeful tactile SFX (`whoosh`, `shutter`, `sub-hit`, `paper`, `tick`) synced to frame-accurate cuts.

---

## 4. Creative Commons, Wikimedia, Freesound & YouTube Monetization Policy

1. **Acceptable Licenses:** `Public Domain`, `PDM`, `CC0`, `CC BY 3.0 / 4.0`, and `CC BY-SA 3.0 / 4.0` (with ShareAlike notice).
2. **Strictly Banned:** `CC BY-NC*`, `CC BY-ND`, `All Rights Reserved` for monetized uploads.
3. **Transformative Value:** Every external asset MUST be transformed via original Hindi narration, Nano Banana relighting/compositing, animated highlights, PBR 3D staging, and custom sound design.
