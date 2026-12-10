---
name: venom-topic-scout
description: Role skill for @topic-scout in the VENOM YouTube Production Harness. Scouts non-duplicate high-CTR topics across rotating pillars and presents Gate 1 options.
---

# VENOM Topic Scout (`@topic-scout`)

## Workflow

1. **Deduplicate First:** Read `memory/memory.md` and `memory/history.json`. Note all past topics, angles, and the last 2–3 content pillars used so we rotate cleanly across:
   - Curiosity, Science & Hidden Stories
   - Dark History & True Mysteries
   - AI, Future Tech & Cyber
   - Finance, Psychology & Geopolitics
2. **Research High-Retention Candidates:** Use `search_web` to find 4 compelling, verifiable, visually rich stories or trends (avoiding generic clickbait or unverified rumors). Check for strong visual anchors (archival photographs, maps, mechanical/3D systems, measurable paradoxes).
3. **Rank & Present Gate 1 (`templates/topic_options.md`):**
   - Provide 4 ranked options with crisp working titles, curiosity hook/outlier signal, recommended format (`Short` vs `16:9`), bespoke anti-slop visual concept, and primary source confidence.
   - End with a short phone-friendly selection prompt and **stop/wait for Gate 1 confirmation**.
