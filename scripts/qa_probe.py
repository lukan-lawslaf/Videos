"""Deterministic FFprobe / FFmpeg Quality Control probe for rendered VENOM videos."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

from env_utils import run_cmd

SILENCE_START_RE = re.compile(r"silence_start:\s*([0-9.]+)")
SILENCE_END_RE = re.compile(r"silence_end:\s*([0-9.]+)")
MAX_YT_DESCRIPTION_CHARS = 4900


def parse_fps(raw: str) -> float:
    """Convert ffprobe r_frame_rate fraction (e.g. '30/1') to float."""
    if "/" in raw:
        num, den = raw.split("/", 1)
        return round(float(num) / float(den), 3) if float(den) else 0.0
    return round(float(raw), 3)


def inspect_streams(video_path: Path) -> dict[str, Any]:
    """Extract container, video, and audio stream metadata with ffprobe."""
    proc = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_format",
            "-show_streams",
            "-of",
            "json",
            str(video_path),
        ]
    )
    data = json.loads(proc.stdout)
    streams = data.get("streams", [])
    fmt = data.get("format", {})

    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    return {
        "duration_sec": round(float(fmt.get("duration", 0.0)), 3),
        "size_bytes": int(fmt.get("size", 0)),
        "video": (
            {
                "codec": v_stream.get("codec_name"),
                "pix_fmt": v_stream.get("pix_fmt"),
                "width": int(v_stream.get("width", 0)),
                "height": int(v_stream.get("height", 0)),
                "fps": parse_fps(str(v_stream.get("r_frame_rate", "0"))),
                "bit_rate": int(v_stream.get("bit_rate", 0) or 0),
            }
            if v_stream
            else None
        ),
        "audio": (
            {
                "codec": a_stream.get("codec_name"),
                "sample_rate": int(a_stream.get("sample_rate", 0)),
                "channels": int(a_stream.get("channels", 0)),
                "bit_rate": int(a_stream.get("bit_rate", 0) or 0),
            }
            if a_stream
            else None
        ),
    }


def analyze_audio_loudness(video_path: Path) -> dict[str, Any]:
    """Measure integrated LUFS, True Peak dBTP, LRA, and long dead-air silence gaps."""
    loud_proc = run_cmd(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(video_path),
            "-af",
            "loudnorm=I=-14:TP=-1.0:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ],
        check=False,
    )
    match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", loud_proc.stderr, re.DOTALL)
    loudness: dict[str, Any] = {}
    if match:
        parsed = json.loads(match.group(0))
        loudness = {
            "integrated_lufs": float(parsed["input_i"]),
            "true_peak_dbtp": float(parsed["input_tp"]),
            "lra_lu": float(parsed["input_lra"]),
            "threshold_lufs": float(parsed["input_thresh"]),
        }

    sil_proc = run_cmd(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(video_path),
            "-af",
            "silencedetect=noise=-45dB:d=1.6",
            "-f",
            "null",
            "-",
        ],
        check=False,
    )
    dead_gaps: list[dict[str, float]] = []
    start: float | None = None
    for line in sil_proc.stderr.splitlines():
        ms = SILENCE_START_RE.search(line)
        if ms:
            start = float(ms.group(1))
            continue
        me = SILENCE_END_RE.search(line)
        if me and start is not None:
            end = float(me.group(1))
            dead_gaps.append(
                {
                    "start_sec": round(start, 2),
                    "end_sec": round(end, 2),
                    "duration_sec": round(end - start, 2),
                }
            )
            start = None

    return {"loudness": loudness, "dead_silence_gaps_over_1_6s": dead_gaps}


def compute_props_sample_points(props: dict[str, Any], duration_sec: float, fps: float) -> list[tuple[str, float]]:
    """Compute representative midpoint timestamps for every distinct scene kind/variant + bookends."""
    scenes = props.get("scenes") or []
    if not scenes:
        return []

    fps = max(1.0, fps)
    cursor_frames = 0
    seen_combos: set[tuple[str, str]] = set()
    points: list[tuple[str, float]] = []
    scene_midpoints: list[tuple[str, float]] = []

    for idx, scene in enumerate(scenes):
        dur_frames = max(15, round(float(scene.get("durationInSec", 4.0)) * fps))
        mid_sec = min(max(0.0, (cursor_frames + dur_frames * 0.5) / fps), max(0.0, duration_sec - 0.1))
        kind = str(scene.get("kind", "unknown"))
        variant = str(scene.get("overlayVariant") or scene.get("threeMode") or "none")
        combo = (kind, variant)
        scene_midpoints.append((f"scene_{idx:02d}_{kind}_{variant}", mid_sec))

        if combo not in seen_combos:
            seen_combos.add(combo)
            points.append((f"variant_{idx:02d}_{kind}_{variant}", mid_sec))

        if idx < len(scenes) - 1:
            t_type = scene.get("transitionType", "fade")
            trans_frames = 0 if t_type == "cut" else min(24, max(0, int(scene.get("transitionFrames", 10))))
            cursor_frames += dur_frames - trans_frames
        else:
            cursor_frames += dur_frames

    # Ensure first scene (intro/hook), final body scene (epilogue), and closing end-screen are always covered
    if scene_midpoints:
        points.append(("intro_00", scene_midpoints[0][1]))
        if len(scene_midpoints) > 1:
            points.append(("epilogue", scene_midpoints[-1][1]))
    closing_dur = float((props.get("brand") or {}).get("closingDurationSec") or 4.0)
    closing_mid = max(0.0, duration_sec - closing_dur * 0.45)
    points.append(("closing_card", min(closing_mid, max(0.0, duration_sec - 0.1))))
    return points


def extract_qc_frames(
    video_path: Path,
    out_dir: Path,
    duration_sec: float,
    props: dict[str, Any] | None = None,
    fps: float = 30.0,
) -> list[str]:
    """Extract deterministic PNG frames across hook, body, distinct scene variants, and closing."""
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_points: list[tuple[str, float]] = [
        ("hook_00", min(0.15, max(0.0, duration_sec - 0.1))),
        ("hook_01", min(1.50, max(0.0, duration_sec - 0.1))),
        ("beat_25", duration_sec * 0.25),
        ("beat_50", duration_sec * 0.50),
        ("beat_75", duration_sec * 0.75),
        ("outro_96", max(0.0, duration_sec * 0.96)),
    ]

    if props:
        for label, ts in compute_props_sample_points(props, duration_sec, fps):
            # Avoid extracting near-identical frames within 0.6s of an existing point
            if not any(abs(ts - existing_ts) < 0.6 for _, existing_ts in raw_points):
                raw_points.append((label, ts))

    extracted: list[str] = []
    for label, ts in raw_points[:24]:
        safe_label = re.sub(r"[^a-zA-Z0-9_-]+", "_", label)
        frame_path = out_dir / f"{safe_label}_{ts:06.2f}s.png"
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-ss",
                f"{ts:.3f}",
                "-i",
                str(video_path),
                "-frames:v",
                "1",
                str(frame_path),
            ]
        )
        extracted.append(str(frame_path))
    return extracted


def validate_caption_array(data: Any, duration_sec: float) -> dict[str, Any]:
    """Verify @remotion/captions array structure and monotonic timestamps."""
    if not isinstance(data, list) or not data:
        return {"valid": False, "reason": "Captions array is empty or not a list"}
    prev_start = -1
    max_end = 0
    for idx, entry in enumerate(data):
        s_ms = int(entry.get("startMs", -1))
        e_ms = int(entry.get("endMs", -1))
        if s_ms < 0 or e_ms < s_ms or s_ms < prev_start:
            return {"valid": False, "reason": f"Non-monotonic or invalid timing at index {idx}"}
        prev_start = s_ms
        max_end = max(max_end, e_ms)
    return {
        "valid": True,
        "token_count": len(data),
        "last_caption_end_sec": round(max_end / 1000.0, 3),
        "exceeds_video_duration": (max_end / 1000.0) > (duration_sec + 0.5),
    }


def validate_description_text(desc_path: Path) -> dict[str, Any]:
    """Verify YouTube description length <= 4900 chars and zero forbidden angle brackets."""
    text = desc_path.read_text(encoding="utf-8").strip()
    length = len(text)
    has_angle_brackets = ("<" in text) or (">" in text)
    valid = (0 < length <= MAX_YT_DESCRIPTION_CHARS) and (not has_angle_brackets)
    reasons: list[str] = []
    if length == 0:
        reasons.append("Description is empty")
    if length > MAX_YT_DESCRIPTION_CHARS:
        reasons.append(f"Description length {length} exceeds safe limit {MAX_YT_DESCRIPTION_CHARS} (YouTube API cap 5000)")
    if has_angle_brackets:
        reasons.append("Description contains '<' or '>' characters rejected by YouTube API")
    return {"valid": valid, "length_chars": length, "reasons": reasons}


def evaluate_checks(
    streams: dict[str, Any],
    audio_info: dict[str, Any],
    fmt: str,
    target_duration: float | None,
    thumb_path: Path | None,
    captions_check: dict[str, Any] | None,
    props_captions_check: dict[str, Any] | None,
    description_check: dict[str, Any] | None,
) -> tuple[str, list[str]]:
    """Run deterministic PASS/FAIL checks against context/youtube_rules.md."""
    failures: list[str] = []
    v = streams.get("video")
    a = streams.get("audio")
    dur = streams.get("duration_sec", 0.0)

    if not v:
        failures.append("Missing video stream")
    else:
        w, h = v["width"], v["height"]
        detected = fmt if fmt != "auto" else ("short" if h > w else "long")
        if detected == "short":
            if (w, h) != (1080, 1920):
                failures.append(f"Expected 1080x1920 for Short, got {w}x{h}")
            if dur >= 60.0:
                failures.append(f"Short duration {dur}s must be strictly < 60.0s")
        else:
            if (w, h) != (1920, 1080):
                failures.append(f"Expected 1920x1080 for Long-Form, got {w}x{h}")
        if v["pix_fmt"] != "yuv420p":
            failures.append(f"Expected yuv420p pixel format, got {v['pix_fmt']}")
        if v["fps"] < 29.9:
            failures.append(f"FPS {v['fps']} below 30 fps minimum")

    if not a:
        failures.append("Missing audio stream")
    else:
        loud = audio_info.get("loudness", {})
        if not loud:
            failures.append("Failed to measure audio LUFS")
        else:
            lufs = loud["integrated_lufs"]
            tp = loud["true_peak_dbtp"]
            if not (-15.5 <= lufs <= -12.5):
                failures.append(f"Integrated loudness {lufs} LUFS outside -15.5..-12.5 LUFS target")
            if tp > -1.0:
                failures.append(f"True peak {tp} dBTP exceeds -1.0 dBTP ceiling")

    if target_duration is not None and abs(dur - target_duration) > max(4.0, target_duration * 0.14):
        failures.append(f"Duration {dur}s deviates beyond tolerance from target {target_duration}s")

    if thumb_path is not None:
        if not thumb_path.exists():
            failures.append(f"Thumbnail missing: {thumb_path}")
        elif thumb_path.stat().st_size > 2 * 1024 * 1024:
            failures.append("Thumbnail exceeds YouTube 2 MB limit")

    if captions_check is not None and not captions_check.get("valid"):
        failures.append(f"Invalid captions file: {captions_check.get('reason')}")

    if props_captions_check is not None:
        if not props_captions_check.get("valid"):
            failures.append(f"Invalid props.json captions: {props_captions_check.get('reason')}")
        elif props_captions_check.get("exceeds_video_duration"):
            failures.append(
                f"Merged props.json captions end at {props_captions_check.get('last_caption_end_sec')}s after video ends ({dur}s)"
            )

    if description_check is not None and not description_check.get("valid"):
        failures.extend(description_check.get("reasons") or ["Invalid description"])

    return ("PASS" if not failures else "FAIL"), failures


def main() -> int:
    parser = argparse.ArgumentParser(description="Deterministic QA verification for rendered VENOM videos.")
    parser.add_argument("--video", required=True, type=Path, help="Rendered MP4 file")
    parser.add_argument("--format", default="auto", choices=["auto", "short", "long"])
    parser.add_argument("--target-duration", type=float, default=None)
    parser.add_argument("--thumbnail", type=Path, default=None)
    parser.add_argument("--captions-json", type=Path, default=None)
    parser.add_argument("--props", type=Path, default=None, help="Optional Remotion props.json for full scene & CTA caption coverage")
    parser.add_argument("--description-file", type=Path, default=None, help="Optional YouTube description.txt pre-flight check")
    parser.add_argument("--frames-out", type=Path, default=None, help="Directory to save QC frame PNGs")
    args = parser.parse_args()

    if not args.video.exists():
        print(json.dumps({"status": "FAIL", "failures": [f"Video missing: {args.video}"]}, indent=2))
        return 1

    props_data: dict[str, Any] | None = None
    if args.props and args.props.exists():
        props_data = json.loads(args.props.read_text(encoding="utf-8"))

    streams = inspect_streams(args.video)
    audio_info = analyze_audio_loudness(args.video) if streams.get("audio") else {}
    video_fps = (streams.get("video") or {}).get("fps") or 30.0

    frames = (
        extract_qc_frames(args.video, args.frames_out, streams["duration_sec"], props=props_data, fps=video_fps)
        if args.frames_out
        else []
    )

    captions_check = (
        validate_caption_array(json.loads(args.captions_json.read_text(encoding="utf-8")), streams["duration_sec"])
        if args.captions_json and args.captions_json.exists()
        else None
    )
    props_captions_check = (
        validate_caption_array(props_data.get("captions"), streams["duration_sec"])
        if props_data and props_data.get("captions") is not None
        else None
    )
    description_check = (
        validate_description_text(args.description_file)
        if args.description_file and args.description_file.exists()
        else None
    )

    status, failures = evaluate_checks(
        streams=streams,
        audio_info=audio_info,
        fmt=args.format,
        target_duration=args.target_duration,
        thumb_path=args.thumbnail,
        captions_check=captions_check,
        props_captions_check=props_captions_check,
        description_check=description_check,
    )

    report = {
        "status": status,
        "video_path": str(args.video),
        "streams": streams,
        "audio_analysis": audio_info,
        "captions_check": captions_check,
        "props_captions_check": props_captions_check,
        "description_check": description_check,
        "extracted_frames": frames,
        "failures": failures,
    }
    print(json.dumps(report, indent=2))
    return 0 if status == "PASS" else 2


if __name__ == "__main__":
    raise SystemExit(main())
