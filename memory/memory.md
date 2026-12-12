# VENOM Production Memory (`memory.md`)

> Updated after every completed production run so the team never repeats topics, carries forward proven visual/audio craft, and learns from every QC pass.

---

## Channel Identity & Preferences (Upgraded 2026-12-12)

- **Channel:** VENOM (`UCRquK6Xy6VqLQuX5SJ2yzRg`)
- **Primary Narration Language:** **Dramatic Conversational Hindi / Hinglish** (modeled on `@dhruvrathee`, `@Shivanshu.Agrawal` `PMZJdZGr9g4`, `@zackdfilms`, and AI doc workflows `E1CzOcQbbXE` / `bDs10QEB9-A`). Reference library saved at `.agents/skills/venom-harness/references/`.
- **Niche Rotation:** Rotate across Curiosity/Science/Hidden Stories, Dark History & True Mysteries, AI/Future Tech/Cyber, and Finance/Psychology/Geopolitics.
- **Visual Direction & Bookends:**
  - Topic-adaptive photorealistic Nano Banana (`image-generator`) / relit Wikimedia plates / PBR 3D — **strictly avoid generic "neon AI slop", flat cartoon SVGs, and unlit dark wireframe boxes**.
  - Consistent **3s `VIDEO #N` Intro Bumper** (`VenomVideoIntro` driven by `runNumber = len(history.runs) + 1`) after non-spoiler cold open + **`PRODUCED BY TEAM VENOM`** closing end-screen (`closingBackdropSrc`) + **mandatory spoken Hindi Like & Subscribe CTA**.
- **Default Voice & Pacing:**
  - Fish Audio `s2.1-pro-free` via `scripts/fish_tts.py` (never paid MCP generation).
  - Default Hindi Narrator: **`rajnish`** (`06134e9a49cb4a36997b75402c8a0621`); alternates `janam`, `prakash`, `dhvani`, `bilingual`.
  - Pacing: `125–140 WPM` (`--speed 0.96–1.00`, `--pause-ms 220`) for 16:9 docs; `135–155 WPM` for Shorts.
  - Caption Sync: Unicode-aware `fish_tts.py` + FFmpeg `silencedetect` -> `@remotion/captions` JSON + `.srt`, rendered with `NotoSansDevanagari` / `NotoSerifDevanagari`.

---

## Completed Runs & Key Learnings

### Run #1 — `project-azorian` (*VIDEO #1*, 2026-12-10)
- **Pillar:** Dark History & True Mysteries
- **Title:** *How the CIA Tried to Steal a Sunken Soviet Nuclear Sub* (`16:9`, `364.7s`, `-14.04 LUFS`, `-1.15 dBTP`)
- **YouTube:** `https://youtu.be/60G3j4I-APM` (`public`, ~16 views in first 48h)
- **Root-Cause Upgrades Completed (2026-12-12):**
  - Switched primary channel voice/script standard to **dramatic conversational Hindi (`125–140 WPM`)** with non-spoiler cold opens and **Gate 2.5** user script review.
  - Created `.agents/skills/venom-harness/references/` (`creator_benchmarks.md`, `hindi_storytelling_playbook.md`, `visual_craft_and_thumbnails.md`, `run1_postmortem.md`).
  - Fixed `ThreeArtifactScene.tsx` dark wireframe boxes, smoothed `AudioTrackLayer.tsx` ducking envelope, made `VenomVideoIntro` & `VenomClosingSignature` prop-driven, added `NotoSansDevanagari` / `NotoSerifDevanagari`, added `--props` & `--description-file` checks to `qa_probe.py` & `youtube_upload.py`, and created `templates/build_props_template.py`.

---

## Recurring Pitfalls to Avoid

- YouTube Data API `snippet.description` rejects descriptions over `5,000` characters (`invalidDescription`); keep `description.txt` compact (`<= 4,500` chars) while preserving all CC BY / CC0 / PD credits and URLs.

- Do not invoke Node/npm/Remotion or outbound API scripts inside the sandbox (`BypassSandbox: true` required for `/home/lawslaf/.local/node` and HTTPS calls).
- Remotion's bundled `chrome-headless-shell` on WSL Ubuntu requires `libnspr4` and `libnss3` (`sudo apt-get update && sudo apt-get install -y libnspr4 libnss3`) for local `remotion render` / `remotion still`; verify with `ldd` or use hosted HyperFrames `render_video` if headless deps aren't installed yet.
- Set `master_loudness.py` true-peak ceiling to `-1.3 dBTP` so AAC encoding overshoot still stays strictly `<= -1.0 dBTP`.
- Do not pick `CC BY-NC` or `CC BY-ND` assets from Freesound or Wikimedia Commons.
- Do not place Shorts captions inside the bottom 22% (`420px`) or top `140px`.
- Do not repeat video title text verbatim on thumbnails or obscure the bottom-right duration zone.
