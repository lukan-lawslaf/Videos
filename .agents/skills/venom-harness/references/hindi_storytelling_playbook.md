# Dramatic Hindi Storytelling & Voice Playbook (`hindi_storytelling_playbook.md`)

**Location:** `.agents/skills/venom-harness/references/hindi_storytelling_playbook.md`

---

## 1. Language & Script Style (Dramatic Conversational Hindi)

- **Default Language:** Write all narration in **dramatic, natural Hindi / Hinglish** (the exact register of Dhruv Rathee and Shivanshu Agrawal — gripping, clear, zero stiff textbook Sanskritization).
- **Devanagari vs. Hinglish for Fish Audio `s2.1-pro-free`:**
  - Write Hindi words cleanly in **Devanagari** (`१`→ use digits `1968`, `4 billion` or `"16,000 फीट गहराई"`), and keep globally recognized names, acronyms, and numbers clean (`CIA`, `Project Azorian`, `4 billion dollars` or `₹15,000 करोड़`) so `s2.1-pro-free` pronounces them naturally.
  - **Always preview/verify** pronunciation on tricky proper nouns in a 1-sentence `fish_tts.py` test if uncertain; spell phonetic loanwords clearly if needed.
- **Typography Compatibility:** Remotion fonts (`src/design/fonts.ts`) include **`NotoSansDevanagari`** and **`NotoSerifDevanagari`** in every pairing (`editorial`, `technical`, `archival`), so Devanagari captions and titles render cleanly with zero missing glyphs.

---

## 2. Pacing, Rhythm & Anti-Clutter Rules

- **Long-Form (16:9) Spoken Cadence:** **`125–140 WPM`** (`--speed 0.96` to `1.00`, `--pause-ms 240`).
  - Let dramatic revelations breathe! Add explicit paragraph breaks (`\n\n`) after jaw-dropping facts so `fish_tts.py` inserts natural pauses.
- **Shorts (9:16) Spoken Cadence:** **`135–155 WPM`** (`--speed 1.00` to `1.04`, `--pause-ms 120`).
- **No Bureaucratic Name-Stacking:**
  - Never dump 4–6 mid-level officials, dates, or technical codes in a single paragraph (`"1974 mein John Parangosky aur Carl Duckett ne..."`).
  - Focus on **1–2 human leads** per chapter and convert raw numbers into visceral human scale (`"इतना गहरा कि तीन बुर्ज खलीफा एक के ऊपर एक डूब जाएं"`).

---

## 3. Non-Spoiler Mystery Hook Formula (`0:00–0:35`)

Never summarize the ending in the opening 30 seconds! Follow this 3-beat cold open:
1. **0:00–0:06 (The Impossible Moment):** Drop straight into the scene or tension (`[tense, quiet] "साल 1968... प्रशांत महासागर की सतह से 16,500 फीट नीचे कुछ ऐसा गिरा, जिसने दुनिया की दो सबसे बड़ी ताकतों की नींद उड़ा दी।"`).
2. **0:06–0:20 (The Stakes / Contrast):** Show why the stakes were insane (cost, secrecy, human risk) without revealing *what* broke or *how* it ended.
3. **0:20–0:32 (The Open Loop + `VIDEO #N` Bumper):** Ask the driving question (`"लेकिन सबसे बड़ा सवाल ये था — क्या ये मिशन कामयाब हुआ, या समंदर ने इतिहास का सबसे महंगा राज़ हमेशा के लिए निगल लिया?"`) → cut into the **3s `VIDEO #N` Intro Plate**.

---

## 4. Mandatory Spoken Closing & `TEAM VENOM` CTA

Every 16:9 video MUST end with a spoken **Hindi Like, Share & Subscribe CTA** woven into the final beat over the `PRODUCED BY TEAM VENOM` End-Screen (never silent dead air!):
> Example pattern (adapt naturally to topic):  
> `[warm, authoritative] "अगर इस कहानी ने आपको सोचने पर मजबूर किया, तो वीडियो को लाइक करें और ऐसी ही अनसुनी कहानियों के लिए VENOM को सब्सक्राइब करना न भूलें। मिलते हैं अगले एपिसोड में।"`

---

## 5. Curated Fish Audio `s2.1-pro-free` Hindi Voice Presets

All presets run strictly via `scripts/fish_tts.py` (`model: s2.1-pro-free`):

| Preset Key | Voice ID | Character / Best Fit |
| --- | --- | --- |
| `rajnish` *(Default)* | `06134e9a49cb4a36997b75402c8a0621` | Deep, calm, serious, authoritative Hindi documentary narrator |
| `janam` | `2f4654989a3147b0a775db4f9a13ae74` | Expressive, dramatic, measured storytelling (biopics & thrillers) |
| `prakash` | `0de8162a9e384545a0106046b57488a7` | Clear, energetic, modern conversational Hindi (Shorts & explainers) |
| `dhvani` | `4bcf9c1ae4eb45dca3cd2a24eca87230` | Low, smooth, measured deep voice (dark mysteries & cyber) |
| `bilingual` | `2e88923b8e4c4b49b9595397d7d6ccbc` | Smooth conversational Hindi + English mix |
