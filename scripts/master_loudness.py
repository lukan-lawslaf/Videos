"""Two-pass EBU R128 loudness mastering (-14.0 LUFS / -1.0 dBTP) with lossless video copy."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from env_utils import run_cmd


def two_pass_loudnorm(in_mp4: Path, out_mp4: Path, target_lufs: float = -14.0, true_peak: float = -1.3) -> dict:
    """Measure audio loudness in pass 1, then apply exact linear loudnorm while copying video."""
    pass1 = run_cmd(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(in_mp4),
            "-af",
            f"loudnorm=I={target_lufs}:TP={true_peak}:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ],
        check=False,
    )
    match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", pass1.stderr, re.DOTALL)
    if not match:
        raise RuntimeError("Failed to measure pass-1 loudnorm statistics")
    stats = json.loads(match.group(0))

    afilter = (
        f"loudnorm=I={target_lufs}:TP={true_peak}:LRA=11:"
        f"measured_I={stats['input_i']}:measured_LRA={stats['input_lra']}:"
        f"measured_TP={stats['input_tp']}:measured_thresh={stats['input_thresh']}:"
        f"offset={stats['target_offset']}:linear=true"
    )
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(in_mp4),
            "-c:v",
            "copy",
            "-af",
            afilter,
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-ar",
            "48000",
            "-movflags",
            "+faststart",
            str(out_mp4),
        ]
    )
    return {
        "input_mp4": str(in_mp4),
        "output_mp4": str(out_mp4),
        "measured_input_lufs": float(stats["input_i"]),
        "measured_input_tp": float(stats["input_tp"]),
        "target_lufs": target_lufs,
        "target_tp": true_peak,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Master rendered MP4 audio to -14 LUFS / -1.0 dBTP.")
    parser.add_argument("--in", dest="in_mp4", required=True, type=Path)
    parser.add_argument("--out", dest="out_mp4", required=True, type=Path)
    parser.add_argument("--lufs", type=float, default=-14.0)
    parser.add_argument("--tp", type=float, default=-1.3)
    args = parser.parse_args()

    result = two_pass_loudnorm(args.in_mp4, args.out_mp4, args.lufs, args.tp)
    print(json.dumps(result, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
