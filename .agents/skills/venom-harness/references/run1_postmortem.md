# Run #1 Technical Post-Mortem (`run1_postmortem.md`)

**Location:** `.agents/skills/venom-harness/references/run1_postmortem.md`  
**Episode:** `project-azorian` (`VIDEO #1` → `https://youtu.be/60G3j4I-APM`) | **Outcome:** Published `2026-12-10`, ~16 views after 48h.

---

## Root Causes & Fixes Applied to the Harness

1. **Rushed Storytelling & Spoiler Cold Open:**
   - *Cause:* `855` tokens (`~938` spoken words) crammed into `352s` (`--speed 1.03`) with 48–60 cuts and a full-plot spoiler in paragraph 2.
   - *Fix:* Switched default channel narrative voice to **dramatic Hindi (`125–140 WPM`, `--speed 0.96–1.00`)**, banned climax spoilers in `0:00–0:35`, and added **Gate 2.5 (User Script Review Gate)** before rendering.
2. **Broken `threeStage` Dark Wireframe Boxes (`EPILOGUE // THE ECHO`):**
   - *Cause:* `depthPlanes` and `artifactMonolith` in `ThreeArtifactScene.tsx` layered dark `#2A313B`/`#2B323B` boxes inside wireframe shells, rendering as unlit black rectangles.
   - *Fix:* Replaced those primitives in `ThreeArtifactScene.tsx` with cleanly lit brushed-metallic/frosted beveled planes + accent rim trim (no wireframe boxes over dark solids).
3. **Pass 2 QC 6-Frame Blind Spot & Missing `props.json` Caption Check:**
   - *Cause:* `qa_probe.py` only extracted 6 fixed timestamps (`0.15s`, `1.5s`, `25%`, `50%`, `75%`, `96%`), missing 54/60 scenes and ignoring merged `closing_cta` captions.
   - *Fix:* Upgraded `qa_probe.py` to accept `--props work/<slug>/props.json`, extracting **1 midpoint frame per distinct `(kind, overlayVariant)` + Intro, Epilogue, and Closing**, and validating `props.captions` directly.
4. **YouTube `400 invalidDescription` (`7,775` chars > `5,000` limit):**
   - *Cause:* Verbose Wikimedia `File:` titles/URLs pushed `description.txt` over YouTube's `5,000`-char API limit.
   - *Fix:* Compacted attribution format + enforced `len(description) <= 4900` and no `<`/`>` inside both `qa_probe.py --description-file` and `youtube_upload.py` pre-flight validation.
5. **Abrupt Binary Audio Ducking & Hardcoded Closing Backdrop:**
   - *Cause:* `AudioTrackLayer.tsx` stepped abruptly between `baseVol` and `duckedVol`, and `VenomBrand.tsx` hardcoded Azorian's ship photo in `teamVenom` closing.
   - *Fix:* Added smooth frame-ramped ducking attack/release in `AudioTrackLayer.tsx` and prop-driven `closingBackdropSrc` + `runNumber` (`VideoIntroPlate`) in `VenomBrand.tsx`.
6. **Heavy Binaries & 10,940-Frame Chunked Render Stalls:**
   - *Cause:* `public/audio/project-azorian/` hit `134M` (unignored `.wav`/`.mp3`/`.mp4`/`.gif`), and 15–20 min Remotion renders triggered false `@monitor` stall alerts.
   - *Fix:* Updated `.gitignore` for generated binary assets, added `templates/build_props_template.py`, and exempted active chunked render progress updates from `@monitor` stall alarms.
