# Production Script & Visual Brief — VENOM

**Run ID / Slug:** `<YYYY-MM-DD-topic-slug>`  
**Topic:** `<Confirmed topic>`  
**Content Pillar:** `<Curiosity & Science | Dark History & Mysteries | AI & Cyber | Finance & Geopolitics>`  
**Confirmed Format (Gate 2):** `<9:16 Short | 16:9 Long-Form>`  
**Target Duration:** `<e.g. 48s | 8m 00s>` (`~<N> spoken words @ 155–165 WPM`)

---

## 1. Topic-Driven Art Direction (No Generic AI Slop)

- **Theme / Preset:** `<e.g. archivalNoir | editorialPaper | tactileTelemetry | geopoliticalAtlas | deepCosmos | custom>`
- **Color Tokens:** Ground `#______` | Surface `#______` | Primary Ink `#______` | Accent `#______` | Alert `#______`
- **Typography:** Display `<Font>` + Body `<Font>` + Mono Evidence Labels `<Font>`
- **Texture & Depth Language:** `<e.g. 35mm film grain, halftone plates, brushed brass/slate 3D depth planes, crisp vector cartography>`
- **VENOM Bookends:**
  - **Opening Signature:** Compact `VenomOpeningSignature` (`0.8s`) woven cleanly right after the `0–2.5s` hook.
  - **Closing Signature:** `<Shorts: seamless loop-back line + top-center emblem | 16:9: end-screen dual-card layout>`

---

## 2. Voice & Audio Plan

- **TTS Engine:** `scripts/fish_tts.py` (strictly `POST https://api.fish.audio/v1/tts`, header `model: s2.1-pro-free`)
- **Voice ID:** `<adrian (bf322df2096a46f18c579d0baa36f41d) | guyzo | deep | slax | custom id>`
- **Speed / Tone:** `<e.g. speed 1.03, measured cinematic gravitas>`
- **Music Bed (Freesound CC0 / CC BY):** `<mood/tempo query + ducking plan -20 dB under voice>`
- **SFX Palette (Freesound / Remotion SFX):** `<mechanical shutter, sub hit, paper turn, data tick>`

---

## 3. Verified Facts & Sources Table

| Claim # | Exact Claim Used in Script | Primary / Authoritative Source URL | Verification Status |
| --- | --- | --- | --- |
| 1 | `<Exact date/number/event>` | `<https://...>` | Verified |
| 2 | `<Exact fact>` | `<https://...>` | Verified |

---

## 4. Narration Script (With Fish Audio `[emotion]` Tags)

> Keep inline `[emotion]` tags natural and concise. Spoken word count excluding `[...]` tags: **`<N>` words**.

```text
[measured, intense] <0–3s Hook line...>

<Beat 1...>

<Beat 2...>

[quiet, haunting] <Closing line / loop bridge...>
```

---

## 5. Scene-by-Scene Shot List & Asset Sourcing Plan

| Scene | Time | Engine / Stack | Visual Layers & Camera Motion | Media / Nano Banana / 3D Assets | Audio & SFX Cue |
| --- | --- | --- | --- | --- | --- |
| **01 Hook** | `0.0–3.2s` | Remotion + Three.js | `<Motion on Frame 0, focal layering>` | `wikimedia_fetch` (`<query>`) + Nano Banana layer split (`--background transparent`) | Sub-hit + shutter |
| **02 Sting** | `3.2–4.0s` | Remotion | `VenomOpeningSignature` integrated transition | Brand mark | Signature metallic hit |
| **03..N** | `...` | Remotion / HyperFrames / 3D | `<Visual shift every 2–5s>` | `<Wikimedia / Nano Banana relit / GIF / 3D>` | `<SFX cue>` |
| **Final** | `<end>` | Remotion | `VenomClosingSignature` + `<loop bridge / end-screen>` | `<Clean return-to-hook visual>` | Tail resolve |

---

## 6. YouTube Packaging & Metadata

- **Title Options (max 60 chars preferred, never duplicate thumbnail words):**
  1. `<Title Option A>`
  2. `<Title Option B>`
  3. `<Title Option C>`
- **Thumbnail Concept (`1280×720` or `1920×1080`):**
  - Focal Subject (1 main subject): `<...>`
  - Contrast / Clue Element (1 supporting prop): `<...>`
  - Overlay Words (2–4 max, NOT repeating title): `<...>`
  - Safe Check: Bottom-right duration corner completely empty; readable at `168×94`.
- **Tags:** `<comma-separated tags>`
- **Category ID:** `<e.g. 27 Education | 28 Science & Technology | 22 People & Blogs | 24 Entertainment>`
- **Description Template (with CC Attributions Placeholder):**
  ```text
  <2-line curiosity hook matching video thesis>

  Chapters (16:9 only):
  00:00 Hook
  ...

  Sources & Credits:
  <Verified source links + auto-populated CC BY / CC BY-SA attributions from attribution.json>
  ```
