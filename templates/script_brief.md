# Production Script & Visual Brief — VENOM

**Run ID / Slug:** `<YYYY-MM-DD-topic-slug>`  
**Episode Number:** `VIDEO #<len(runs) + 1 from memory/history.json>`  
**Topic:** `<Confirmed topic>`  
**Content Pillar:** `<Curiosity & Science | Dark History & Mysteries | AI & Cyber | Finance & Geopolitics>`  
**Confirmed Format (Gate 2):** `<9:16 Short | 16:9 Long-Form>`  
**Target Duration:** `<e.g. 45s | 6m 30s>` (`~<N> spoken words @ 125–140 WPM for 16:9 / 135–155 WPM for Shorts`)

---

## 1. Thumbnail & Title First (CTR Packaging Before Scripting)

- **Primary Title (`<= 60 chars`, Hindi/Hinglish or curiosity hook matching audio):** `<Title>`
- **Alternate Titles (2):** `<Option B>` | `<Option C>`
- **Thumbnail Concept (`1920×1080` or `1280×720`):**
  - Focal Subject (1 hero visual via `image-generator` / Nano Banana): `<...>`
  - Contrast Clue (1 supporting prop/color): `<...>`
  - Overlay Words (`0–3` bold words max, **NO words repeated from Title**): `<...>`
  - Safe Check: Bottom-right `22% × 20%` clear; legible at `168×94`.
- **Tags:** `<comma-separated tags>`
- **Category ID:** `<27 Education | 28 Science & Technology | 24 Entertainment | 22 People & Blogs>`

---

## 2. Topic-Driven Art Direction & Channel Bookends

- **Theme / Preset:** `<archivalNoir | editorialPaper | tactileTelemetry | geopoliticalAtlas | deepCosmos | custom>`
- **Color Tokens:** Ground `#______` | Surface `#______` | Primary Ink `#______` | Accent `#______` | Alert `#______`
- **Typography:** Display + Body + Mono (auto-includes `NotoSansDevanagari` / `NotoSerifDevanagari`)
- **Intro Bumper (`16:9`):** `VenomVideoIntro` (`VIDEO #N`, `3s`) placed cleanly after the `0–30s` non-spoiler mystery cold open, using topic `introBackdropSrc`.
- **Closing End-Screen (`16:9`):** `VenomClosingSignature` (`closingStyle: "teamVenom"`, prop `closingBackdropSrc`) + **mandatory spoken Hindi Like & Subscribe CTA**.
- *(For `9:16` Shorts: brief `VenomOpeningSignature` after frame-0 hook + loop-back `VenomClosingSignature`.)*

---

## 3. Voice & Audio Plan (Dramatic Hindi Default)

- **TTS Engine:** `scripts/fish_tts.py` (`model: s2.1-pro-free`)
- **Voice ID:** `<rajnish (06134e9a49cb4a36997b75402c8a0621) | janam | prakash | dhvani | bilingual>`
- **Cadence:** `--speed <0.96–1.00 for 16:9 | 1.00–1.04 for Shorts>` `--pause-ms <220 | 120>`
- **Music & SFX (Freesound CC0 / CC BY):** `<Atmospheric bed + smooth ramped ducking + tactile SFX cues>`

---

## 4. Verified Facts & Sources Table

| Claim # | Exact Claim Used in Script | Primary / Authoritative Source URL | Verification Status |
| --- | --- | --- | --- |
| 1 | `<Exact date/number/event>` | `<https://...>` | Verified |

---

## 5. Dramatic Hindi / Hinglish Narration Script (Non-Spoiler Cold Open + Spoken CTA)

> Spoken word count excluding `[...]` tags: **`<N>` words** (`~<WPM> WPM`).  
> Check: `0:00–0:30` sets unresolved mystery & stakes **without spoiling the ending**; max `1–2` named human leads per chapter; includes dramatic paragraph pauses and final spoken Like & Subscribe CTA.

```text
[tense, measured] <0–30s Non-Spoiler Mystery Hook...>

<Chapter 1...>

[warm, authoritative] <Mandatory Hindi Like & Subscribe CTA...>
```

---

## 6. Scene-by-Scene Visual Plan (Tier 1 Nano Banana / Relit Media / PBR 3D Only)

> **Ban:** Zero unlit dark wireframe boxes, zero flat cartoon SVG substitutes for hero hardware/people.

| Scene | Time | Engine / Kind | Visual Demonstration & Camera Motion | Assets (`image-generator` / `wikimedia_fetch` / `HyperFrames` / PBR 3D) | SFX Cue |
| --- | --- | --- | --- | --- | --- |
| **01 Hook** | `0:00–0:08` | `nanoLayers` / `archivalPlate` | `<Visualizes cold-open tension immediately>` | `<Nano Banana hero plate>` | Sub-hit |
| **...** | `...` | `...` | `<Visualizes every key sentence>` | `<...>` | `<...>` |

---

## 7. YouTube Description (`<= 4,900` Chars, No `<` or `>`)

```text
<2-line Hindi/Hinglish curiosity hook>

Chapters:
00:00 Intro
...

Sources & Credits:
<Compact URLs + CC BY / CC BY-SA attributions>
```
