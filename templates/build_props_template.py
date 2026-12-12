"""Reusable topic-agnostic Remotion props builder for VENOM productions.

Reads work/<slug>/timeline_spec.json, narration.captions.json, optional closing_cta.captions.json,
and memory/history.json to emit work/<slug>/props.json and work/<slug>/chapters.txt with
transition-compensated timing matching src/compositions/timelineUtils.ts.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any


def shift_captions(entries: list[dict[str, Any]], offset_sec: float) -> list[dict[str, Any]]:
    """Shift @remotion/captions timestamps cleanly by offset_sec."""
    offset_ms = int(round(offset_sec * 1000))
    shifted: list[dict[str, Any]] = []
    for item in entries:
        shifted.append(
            {
                "text": item["text"],
                "startMs": int(item["startMs"]) + offset_ms,
                "endMs": int(item["endMs"]) + offset_ms,
                "timestampMs": (int(item["timestampMs"]) + offset_ms) if item.get("timestampMs") is not None else None,
                "confidence": item.get("confidence"),
            }
        )
    return shifted


def format_chapter_ts(seconds: float) -> str:
    """Format seconds as MM:SS for YouTube description chapters."""
    total = max(0, int(round(seconds)))
    mins, secs = divmod(total, 60)
    return f"{mins:02d}:{secs:02d}"


def build_props(
    spec_path: Path,
    narration_captions_path: Path,
    closing_captions_path: Path | None,
    history_path: Path,
    out_props_path: Path,
    out_chapters_path: Path,
    fps: int = 30,
) -> dict[str, Any]:
    """Assemble props.json + YouTube chapters.txt from declarative timeline_spec.json."""
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    history = json.loads(history_path.read_text(encoding="utf-8")) if history_path.exists() else {"runs": []}
    run_number = len(history.get("runs", [])) + 1

    scenes = spec.get("scenes", [])
    narration_offset_sec = float(spec.get("audio", {}).get("narrationOffsetSec", 0.0))
    main_captions = shift_captions(
        json.loads(narration_captions_path.read_text(encoding="utf-8")),
        narration_offset_sec,
    )

    # Calculate exact timeline starts matching src/compositions/timelineUtils.ts
    cursor_frames = 0
    chapters: list[str] = []
    seen_chapters: set[str] = set()
    for idx, scene in enumerate(scenes):
        chap = scene.get("chapterTitle")
        if chap and chap not in seen_chapters:
            seen_chapters.add(chap)
            chapters.append(f"{format_chapter_ts(cursor_frames / fps)} {chap}")

        dur_frames = max(15, round(float(scene["durationInSec"]) * fps))
        if idx < len(scenes) - 1:
            t_type = scene.get("transitionType", "fade")
            trans_frames = 0 if t_type == "cut" else min(24, max(0, int(scene.get("transitionFrames", 10))))
            cursor_frames += dur_frames - trans_frames
        else:
            cursor_frames += dur_frames

    closing_offset_sec = round(cursor_frames / fps, 3)
    if closing_captions_path and closing_captions_path.exists():
        cta_offset = float(spec.get("audio", {}).get("closingNarrationOffsetSec", closing_offset_sec))
        cta_captions = shift_captions(json.loads(closing_captions_path.read_text(encoding="utf-8")), cta_offset)
        main_captions.extend(cta_captions)
        spec.setdefault("audio", {})["closingNarrationOffsetSec"] = cta_offset

    brand = spec.setdefault("brand", {})
    brand.setdefault("runNumber", run_number)
    brand.setdefault("closingStyle", "teamVenom")

    props = {
        "slug": spec["slug"],
        "topic": spec["topic"],
        "artDirection": spec["artDirection"],
        "scenes": scenes,
        "captions": main_captions,
        "audio": spec.get("audio", {}),
        "brand": brand,
        "showCaptions": spec.get("showCaptions", True),
    }

    out_props_path.parent.mkdir(parents=True, exist_ok=True)
    out_props_path.write_text(json.dumps(props, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    out_chapters_path.write_text("\n".join(chapters) + "\n", encoding="utf-8")
    return {"props": str(out_props_path), "chapters": str(out_chapters_path), "run_number": run_number, "scenes": len(scenes)}


def main() -> int:
    parser = argparse.ArgumentParser(description="Build Remotion props.json cleanly from timeline_spec.json.")
    parser.add_argument("--spec", required=True, type=Path)
    parser.add_argument("--captions", required=True, type=Path)
    parser.add_argument("--closing-captions", type=Path, default=None)
    parser.add_argument("--history", type=Path, default=Path("memory/history.json"))
    parser.add_argument("--out-props", required=True, type=Path)
    parser.add_argument("--out-chapters", required=True, type=Path)
    args = parser.parse_args()

    result = build_props(
        spec_path=args.spec,
        narration_captions_path=args.captions,
        closing_captions_path=args.closing_captions,
        history_path=args.history,
        out_props_path=args.out_props,
        out_chapters_path=args.out_chapters,
    )
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
