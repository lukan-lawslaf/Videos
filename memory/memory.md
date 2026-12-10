# VENOM Production Memory (`memory.md`)

> Updated after every completed production run so the team never repeats topics, carries forward proven visual/audio craft, and learns from every QC pass.

---

## Channel Identity & Preferences (Established 2026-12-10)

- **Channel:** VENOM (`UCRquK6Xy6VqLQuX5SJ2yzRg`)
- **Niche Rotation:** Rotate across Curiosity/Science/Hidden Stories, Dark History & True Mysteries, AI/Future Tech/Cyber, and Finance/Psychology/Geopolitics.
- **Visual Direction Standard:**
  - Topic-adaptive, bespoke, richly detailed visual craft — **strictly avoid generic "neon AI slop"**.
  - Maintain a **consistent VENOM Opening Signature** (brief tactile emblem/sting woven into the hook) and **VENOM Closing Sign-Off** (loop bridge on Shorts, branded end-screen layout on 16:9).
- **Default Voice & Sync:**
  - Fish Audio `s2.1-pro-free` via `scripts/fish_tts.py` (never paid MCP generation).
  - Default Narrator: **Adrian** (`bf322df2096a46f18c579d0baa36f41d`, deep measured dramatic storytelling); alternates: `guyzo`, `deep`, `slax`.
  - Caption Sync: Chunked `ffprobe` + `ffmpeg silencedetect` proportional alignment to `@remotion/captions` JSON + `.srt`.

---

## Completed Runs & Key Learnings

### Run #1 — `project-azorian` (*VIDEO #1*, 2026-12-10)
- **Pillar:** Dark History & True Mysteries
- **Title:** *How the CIA Tried to Steal a Sunken Soviet Nuclear Sub* (`16:9`, `364.7s`, `-14.04 LUFS`, `-1.15 dBTP`)
- **YouTube:** `https://youtu.be/60G3j4I-APM` (`public`)
- **User Review & Harness Improvements Needed for Next Run:**
  - **Pacing & Story Arc:** First cut felt too fast (~59 rapid cuts, dense info dump in intro) — slow delivery slightly, let story beats breathe, and build mystery in the hook before explaining the whole premise.
  - **Intro & Closing Standard:** Open with a ~3s numbered series title card (`VIDEO #1`, `#2`, etc.) and close on a textured archival `PRODUCED BY TEAM VENOM` End-Screen frame with a spoken Like & Subscribe CTA.
  - **Realistic Metallic Assets:** Avoid pale flat vector overlays for hero machinery (use 3D PBR weathered textures or Nano Banana photorealistic renders).
  - **No Broken `threeStage` Wireframes + Full Scene Coverage QC:** `threeStage` (`depthPlanes`/`artifactMonolith`) produced unlit dark wireframe boxes that slipped past 6-timestamp Pass 2 sampling; Pass 2 `@checker` must inspect at least one frame from every distinct scene kind/template plus Epilogue/Closing.

---

## Recurring Pitfalls to Avoid

- YouTube Data API `snippet.description` rejects descriptions over `5,000` characters (`invalidDescription`); keep `description.txt` compact (`<= 4,500` chars) while preserving all CC BY / CC0 / PD credits and URLs.

- Do not invoke Node/npm/Remotion or outbound API scripts inside the sandbox (`BypassSandbox: true` required for `/home/lawslaf/.local/node` and HTTPS calls).
- Remotion's bundled `chrome-headless-shell` on WSL Ubuntu requires `libnspr4` and `libnss3` (`sudo apt-get update && sudo apt-get install -y libnspr4 libnss3`) for local `remotion render` / `remotion still`; verify with `ldd` or use hosted HyperFrames `render_video` if headless deps aren't installed yet.
- Set `master_loudness.py` true-peak ceiling to `-1.3 dBTP` so AAC encoding overshoot still stays strictly `<= -1.0 dBTP`.
- Do not pick `CC BY-NC` or `CC BY-ND` assets from Freesound or Wikimedia Commons.
- Do not place Shorts captions inside the bottom 22% (`420px`) or top `140px`.
- Do not repeat video title text verbatim on thumbnails or obscure the bottom-right duration zone.
