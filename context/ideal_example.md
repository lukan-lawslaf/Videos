# Ideal Production Blueprint (`ideal_example.md`)

> **ANTI-COPYING RULE:** This file illustrates the **structural standard, pacing density, tagging discipline, and QC evidence format** expected across VENOM runs. **NEVER reuse this example's topic, phrasing, hook wording, historical facts, or color palette** in an actual production. Always create fresh, topic-native creative work.

---

## 1. Structural Example — 48s YouTube Short (`9:16`)

**Confirmed Spec:** `9:16 Short` | Target `48s` | Pillar: *Dark History / Engineering Mystery*  
**Art Direction:** *Archival Blueprint & Brass* (`#101214` slate ground, `#EDE6D6` warm parchment, `#C77D32` oxidized brass, `#B83B2B` wax-seal crimson, condensed display + mono evidence labels, subtle 35mm grain).  
**Voice:** Fish Audio `s2.1-pro-free`, preset `adrian` (`bf322df2096a46f18c579d0baa36f41d`), speed `1.04`.

### Beat-by-Beat Script & Visual Mapping (~125 spoken words = ~47s)

| Time | Beat | Emotion-Tagged Narration (Fish Audio `s2.1-pro-free`) | Layered Visual & Sound Execution |
| --- | --- | --- | --- |
| `0.0–3.2s` | **Hook (Frame 0 Motion)** | `[grave, intense] A single typo on a brass dial sent an entire submarine fleet to the wrong ocean.` | Wikimedia archival submarine schematic isolated via Nano Banana SVG layer split, animated crimson target pin snapping onto 3D wireframe globe (`ThreeArtifactScene`), heavy mechanical `shutter-click` SFX + sub-drop. |
| `3.2–4.1s` | **VENOM Sting** | *(0.8s breath transition)* | `VenomOpeningSignature` thin slate-and-brass monolith hairline slash overlaid cleanly at lower-center transition. |
| `4.1–16.0s` | **Escalation 1 (Evidence)** | `[measured, deliberate] In 1913, naval engineers engraved a degree scale off by just four arc-minutes...` | Multi-layer parchment blueprint (`LayeredScene`) + Nano Banana relit brass vernier close-up GIF subtle rotation + zoomed metric callout (`0° 04'`) + Freesound mechanical tick bed. |
| `16.0–33.0s` | **Escalation 2 (Consequence)** | `[building tension] Across three thousand miles of open sea, that microscopic slip multiplied into eighty miles of blind drift...` | Three.js vector drift arc across dark bathymetric plane + archival map plates sliding via `TransitionSeries` wipe + ducked tense string pulse. |
| `33.0–44.5s` | **Climax & Payoff** | `[authoritative] When the fog finally cleared, three dreadnoughts were staring directly at the wrong coastline.` | Nano Banana dramatic fog-lit silhouette composite + sharp crimson radar ring + crisp kinetic stat card. |
| `44.5–48.0s` | **Loop Closing Bridge** | `[quiet, haunting] And every chart since carries a hidden rule written because...` *(cuts seamlessly into Frame 0: "...a single typo on a brass dial...")* | `VenomClosingSignature` compact top-center emblem while visual cross-dissolves back to the brass dial from frame 0; captions stay strictly inside `y = 1140..1400px`. |

---

## 2. Structural Example — QA Evidence Standard (`Pass 2`)

A valid Checker report cites **only directly observed values**, never vague praise:
- `ffprobe`: `1080x1920`, `30.00 fps`, `h264 (yuv420p)`, `duration = 47.83s`, audio `aac 48000 Hz stereo`.
- `loudnorm`: `input_i = -14.1 LUFS`, `input_tp = -1.3 dBTP`, `lra = 4.6 LU`.
- Inspected frames (`out/qc_frames/example-slug/`):
  - `frame_01_00s.png`: Hook typography centered at `y=520`, 3D globe crisp, no overlap in top `140px`.
  - `frame_03_24s.png`: Captions positioned at `y=1240..1380`, well clear of bottom `420px` YouTube UI zone.
  - `frame_06_47s.png`: Closing VENOM emblem sharp, loop transition matches frame 0 background tone.
- Verdict: **`Confirmed / Approved`** (all 5 criteria scored `4` or `5`).
