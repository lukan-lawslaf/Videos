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

*(No videos published yet — ready for Run #1!)*

---

## Recurring Pitfalls to Avoid

- Do not invoke Node/npm/Remotion or outbound API scripts inside the sandbox (`BypassSandbox: true` required for `/home/lawslaf/.local/node` and HTTPS calls).
- Remotion's bundled `chrome-headless-shell` on WSL Ubuntu requires `libnspr4` and `libnss3` (`sudo apt-get update && sudo apt-get install -y libnspr4 libnss3`) for local `remotion render` / `remotion still`; verify with `ldd` or use hosted HyperFrames `render_video` if headless deps aren't installed yet.
- Set `master_loudness.py` true-peak ceiling to `-1.3 dBTP` so AAC encoding overshoot still stays strictly `<= -1.0 dBTP`.
- Do not pick `CC BY-NC` or `CC BY-ND` assets from Freesound or Wikimedia Commons.
- Do not place Shorts captions inside the bottom 22% (`420px`) or top `140px`.
- Do not repeat video title text verbatim on thumbnails or obscure the bottom-right duration zone.
