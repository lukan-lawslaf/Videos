# GEMINI.md — VENOM Harness Entry

This project operates under `AGENTS.md` and the **6-Layer VENOM YouTube Production Harness**.

Before planning, writing scripts, sourcing assets, rendering video, or running a Swarm:
1. Read `AGENTS.md` (strict guardrails, anti-AI-slop mandate, Gate 1–3 approvals, runtime rules).
2. Load `.agents/skills/venom-harness/SKILL.md` for the full end-to-end pipeline, tool commands, and Swarm orchestration protocol.
3. Consult `context/task_definition.md`, `context/youtube_rules.md`, `context/evaluation_rubric.md`, and `memory/memory.md` as appropriate for your active role.

Non-negotiable reminders:
- TTS strictly via `scripts/fish_tts.py` (`Fish_Audio` from `.env`, HTTP header `model: s2.1-pro-free`) — **never** paid Fish Audio MCP generation tools.
- Never print or commit `.env`, `client_secret.json`, or `youtube_token.json`.
- Never execute `scripts/youtube_upload.py` without explicit human approval at Gate 3.
