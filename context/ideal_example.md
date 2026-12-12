# Ideal Production Blueprint (`ideal_example.md`)

> **ANTI-COPYING RULE:** This file illustrates the **structural standard, pacing density, non-spoiler Hindi narrative rhythm, and QC evidence format** expected across VENOM runs. **NEVER reuse this example's topic, phrasing, hook wording, historical facts, or color palette** in an actual production.

---

## 1. Structural Example — 6m Dramatic Hindi Documentary (`16:9`)

**Confirmed Spec:** `16:9 Long-Form` | Target `~6m 00s` | Pillar: *Finance, Psychology & Geopolitics*  
**Art Direction:** *Editorial Paper & Crimson* (`#F2EDE2` / `#161615` / `#9E2A2B` or dark *Geopolitical Atlas* `#121614` / `#C29B48` — matched to the story).  
**Voice:** Fish Audio `s2.1-pro-free`, preset `rajnish` (`06134e9a49cb4a36997b75402c8a0621`), `--speed 0.98`, `--pause-ms 220` (`~132 WPM`, ~`780` spoken words total).

### Narrative Arc & Visual Mapping

| Segment | Time | Non-Spoiler Narrative Beat (Hindi / Hinglish) | Visual & Sound Craft |
| --- | --- | --- | --- |
| **Cold Open (No Spoilers!)** | `0:00–0:28` | `[tense, quiet] "साल 1991... भारत के पास सिर्फ 15 दिन का विदेशी मुद्रा भंडार बचा था। अगर एक कॉल न आता, तो पूरा देश डिफ़ॉल्ट हो जाता..."` *(Sets impossible crisis & stakes without revealing the final rescue!)* | `image-generator` (Nano Banana) atmospheric 1991 airport tarmac scene + subtle red ticker pulse + `sub-bass` tension drone. |
| **Bumper** | `0:28–0:31` | *(3s breath)* | `VenomVideoIntro` (`VIDEO #2`) with topic-matched `introBackdropSrc`. |
| **Ch. 1–3** | `0:31–5:35` | Conversational dramatic Hindi (`125–140 WPM`), max 1–2 named human characters per chapter, `0.6s–1.0s` pauses after key twists, open loops leading into every chapter transition. | Relit Wikimedia archival plates (`archivalPlate`) + Nano Banana layered parallax (`nanoLayers`) + animated map routes + crisp `kineticData` metrics + smooth ramped music ducking. |
| **Closing CTA** | `5:35–5:52` | `[warm, authoritative] "अगर इस अनसुनी कहानी ने आपको सोचने पर मजबूर किया, तो वीडियो को लाइक करें और VENOM को सब्सक्राइब करना न भूलें।"` | `VenomClosingSignature` (`closingStyle: "teamVenom"` + topic `closingBackdropSrc`), leaving card pockets clean. |

---

## 2. Structural Example — QA Evidence Standard (`Pass 2`)

Checker reports **only directly observed values**:
- `qa_probe.py --props work/<slug>/props.json --description-file work/<slug>/description.txt`:
  - `status: "PASS"`, `1920x1080`, `30.00 fps`, `yuv420p`, `duration = 354.2s`.
  - `loudnorm`: `integrated_lufs = -14.08`, `true_peak_dbtp = -1.22`, `dead_silence_gaps_over_1_6s = []`.
  - `props_captions_check`: `valid = true`, `exceeds_video_duration = false` (includes `closing_cta`!).
  - `description_check`: `valid = true`, `length_chars = 3840` (`<= 4900`).
- Inspected PNGs (`out/qc_frames/<slug>/`): `intro_00`, `variant_*`, `epilogue`, `closing_card`, and `out/<slug>_thumb.png`.
- Verdict: **`Confirmed / Approved`**.
