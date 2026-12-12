"""Fish Audio REST TTS generator strictly pinned to free model `s2.1-pro-free`.

Generates narration audio from inline-[emotion]-tagged scripts, chunks long text on
sentence boundaries, concatenates audio via FFmpeg, and emits synchronized SRT and
@remotion/captions JSON files using FFmpeg silence detection + duration alignment.
"""

from __future__ import annotations

import argparse
import re
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

import requests

from env_utils import (
    DEFAULT_ENV_PATH,
    probe_duration_sec,
    require_env_key,
    run_cmd,
    strip_emotion_tags,
    write_json_atomic,
)

FISH_TTS_URL = "https://api.fish.audio/v1/tts"
ENFORCED_MODEL = "s2.1-pro-free"

VOICE_PRESETS: dict[str, str] = {
    # Hindi dramatic & documentary voices (primary channel voice)
    "rajnish": "06134e9a49cb4a36997b75402c8a0621",   # Deep, calm, serious, authoritative Hindi documentary
    "janam": "2f4654989a3147b0a775db4f9a13ae74",     # Expressive, dramatic, measured Hindi storytelling
    "prakash": "0de8162a9e384545a0106046b57488a7",   # Clear, energetic conversational Hindi (Shorts/explainers)
    "dhvani": "4bcf9c1ae4eb45dca3cd2a24eca87230",    # Low, smooth, measured deep Hindi narrator
    "bilingual": "2e88923b8e4c4b49b9595397d7d6ccbc", # Smooth Hindi + English mix
    # English documentary voices
    "adrian": "bf322df2096a46f18c579d0baa36f41d",    # Deep, measured, serious storytelling
    "guyzo": "8ec9973300874562962bbcb300f82213",     # Deep, authoritative, expressive narrative
    "deep": "bb742915b1fa41b389a850b11efae0c8",      # Smooth, calm, documentary narration
    "slax": "c5f56a6cc2ec4fa8920cb4c5889a3fb7",      # Crisp, measured educational explainer
}

SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?।॥])\s+|\n+")
SILENCE_START_RE = re.compile(r"silence_start:\s*([0-9.]+)")
SILENCE_END_RE = re.compile(r"silence_end:\s*([0-9.]+)")


def resolve_voice_id(voice_arg: str) -> str:
    """Resolve a preset alias or explicit Fish Audio reference_id hex string."""
    key = voice_arg.strip().lower()
    if key in VOICE_PRESETS:
        return VOICE_PRESETS[key]
    return voice_arg.strip()


def split_text_chunks(text: str, max_chars: int) -> list[str]:
    """Split script into API-friendly chunks along paragraph and sentence boundaries."""
    cleaned = text.strip()
    if not cleaned:
        raise ValueError("Input TTS text is empty")
    if len(cleaned) <= max_chars:
        return [cleaned]

    units = [u.strip() for u in SENTENCE_SPLIT_RE.split(cleaned) if u.strip()]
    chunks: list[str] = []
    current: list[str] = []
    current_len = 0

    for unit in units:
        add_len = len(unit) + (1 if current else 0)
        if current and current_len + add_len > max_chars:
            chunks.append(" ".join(current))
            current = [unit]
            current_len = len(unit)
        elif len(unit) > max_chars:
            if current:
                chunks.append(" ".join(current))
                current = []
                current_len = 0
            words = unit.split()
            buf: list[str] = []
            buf_len = 0
            for w in words:
                w_add = len(w) + (1 if buf else 0)
                if buf and buf_len + w_add > max_chars:
                    chunks.append(" ".join(buf))
                    buf = [w]
                    buf_len = len(w)
                else:
                    buf.append(w)
                    buf_len += w_add
            if buf:
                chunks.append(" ".join(buf))
        else:
            current.append(unit)
            current_len += add_len

    if current:
        chunks.append(" ".join(current))
    return chunks


def call_fish_tts(
    api_key: str,
    text: str,
    reference_id: str | None,
    audio_format: str,
    sample_rate: int,
    speed: float,
    volume: float,
    chunk_length: int,
    temperature: float,
    top_p: float,
    normalize: bool,
    max_retries: int = 4,
) -> bytes:
    """Send a single POST /v1/tts request strictly with model header s2.1-pro-free."""
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "model": ENFORCED_MODEL,
    }
    payload: dict[str, Any] = {
        "text": text,
        "format": audio_format,
        "sample_rate": sample_rate,
        "chunk_length": max(100, min(300, chunk_length)),
        "temperature": temperature,
        "top_p": top_p,
        "normalize": normalize,
        "prosody": {
            "speed": speed,
            "volume": volume,
        },
    }
    if reference_id:
        payload["reference_id"] = reference_id

    for attempt in range(max_retries):
        resp = requests.post(FISH_TTS_URL, headers=headers, json=payload, timeout=120)
        if resp.status_code == 200 and resp.content:
            return resp.content
        if resp.status_code in (429, 500, 502, 503, 504) and attempt < max_retries - 1:
            time.sleep(min(15.0, 1.5 * (2**attempt)))
            continue
        detail = resp.text[:400] if resp.text else "<empty body>"
        raise RuntimeError(f"Fish Audio TTS failed ({resp.status_code}): {detail}")

    raise RuntimeError("Fish Audio TTS failed after retries")


def detect_speech_spans(audio_path: Path, total_duration: float) -> list[tuple[float, float]]:
    """Use FFmpeg silencedetect to identify active non-silent speech spans."""
    proc = run_cmd(
        [
            "ffmpeg",
            "-hide_banner",
            "-i",
            str(audio_path),
            "-af",
            "silencedetect=noise=-36dB:d=0.16",
            "-f",
            "null",
            "-",
        ],
        check=False,
    )
    silences: list[tuple[float, float]] = []
    pending_start: float | None = None
    for line in proc.stderr.splitlines():
        m_start = SILENCE_START_RE.search(line)
        if m_start:
            pending_start = float(m_start.group(1))
            continue
        m_end = SILENCE_END_RE.search(line)
        if m_end:
            end_val = float(m_end.group(1))
            start_val = pending_start if pending_start is not None else 0.0
            silences.append((max(0.0, start_val), min(total_duration, end_val)))
            pending_start = None
    if pending_start is not None:
        silences.append((max(0.0, pending_start), total_duration))

    spans: list[tuple[float, float]] = []
    cursor = 0.0
    for s_start, s_end in silences:
        if s_start - cursor > 0.04:
            spans.append((cursor, s_start))
        cursor = max(cursor, s_end)
    if total_duration - cursor > 0.04:
        spans.append((cursor, total_duration))

    if not spans:
        return [(0.0, total_duration)]
    return spans


def align_words_to_spans(
    words: list[str],
    spans: list[tuple[float, float]],
    offset_sec: float,
) -> list[dict[str, Any]]:
    """Distribute spoken words proportionally across active audio spans."""
    if not words:
        return []
    weights = [max(2, sum(1 for ch in w if ch.isalnum()) + 1) for w in words]
    total_weight = sum(weights)
    total_speech = sum(end - start for start, end in spans)
    if total_speech <= 0.01:
        total_speech = spans[-1][1] - spans[0][0]
        spans = [(spans[0][0], spans[-1][1])]

    # Map cumulative normalized progress [0, 1] onto active speech spans
    def map_progress(frac: float) -> float:
        target = max(0.0, min(1.0, frac)) * total_speech
        acc = 0.0
        for s_start, s_end in spans:
            span_len = s_end - s_start
            if acc + span_len >= target:
                return s_start + (target - acc)
            acc += span_len
        return spans[-1][1]

    captions: list[dict[str, Any]] = []
    running = 0
    for idx, word in enumerate(words):
        start_frac = running / total_weight
        running += weights[idx]
        end_frac = running / total_weight
        start_ms = int(round((offset_sec + map_progress(start_frac)) * 1000))
        end_ms = max(start_ms + 40, int(round((offset_sec + map_progress(end_frac)) * 1000)))
        text_token = word if idx == 0 and offset_sec == 0 else f" {word}"
        captions.append(
            {
                "text": text_token,
                "startMs": start_ms,
                "endMs": end_ms,
                "timestampMs": int(round((start_ms + end_ms) / 2)),
                "confidence": None,
            }
        )
    return captions


def format_srt_ts(ms: int) -> str:
    """Format milliseconds into HH:MM:SS,mmm SRT timestamp."""
    ms = max(0, ms)
    hours, rem = divmod(ms, 3_600_000)
    minutes, rem = divmod(rem, 60_000)
    seconds, millis = divmod(rem, 1000)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{millis:03d}"


def build_srt(captions: list[dict[str, Any]], words_per_cue: int = 5) -> str:
    """Group word-level Caption entries into readable SRT blocks."""
    if not captions:
        return ""
    blocks: list[str] = []
    cue_idx = 1
    for i in range(0, len(captions), words_per_cue):
        group = captions[i : i + words_per_cue]
        start_ms = group[0]["startMs"]
        end_ms = group[-1]["endMs"]
        line = "".join(item["text"] for item in group).strip()
        blocks.append(f"{cue_idx}\n{format_srt_ts(start_ms)} --> {format_srt_ts(end_ms)}\n{line}\n")
        cue_idx += 1
    return "\n".join(blocks)


def concatenate_audio_chunks(
    chunk_files: list[Path],
    out_path: Path,
    sample_rate: int,
    pause_ms: int,
    tmp_dir: Path,
) -> list[tuple[Path, float, float]]:
    """Normalize and concatenate chunk audio files into out_path, returning timeline offsets."""
    norm_files: list[Path] = []
    durations: list[float] = []

    for idx, src in enumerate(chunk_files):
        norm_wav = tmp_dir / f"norm_{idx:03d}.wav"
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-i",
                str(src),
                "-ar",
                str(sample_rate),
                "-ac",
                "1",
                "-c:a",
                "pcm_s16le",
                str(norm_wav),
            ]
        )
        norm_files.append(norm_wav)
        durations.append(probe_duration_sec(norm_wav))

    silence_wav = tmp_dir / "silence.wav"
    pause_sec = pause_ms / 1000.0
    if pause_ms > 0 and len(norm_files) > 1:
        run_cmd(
            [
                "ffmpeg",
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-f",
                "lavfi",
                "-i",
                f"anullsrc=r={sample_rate}:cl=mono",
                "-t",
                f"{pause_sec:.3f}",
                "-c:a",
                "pcm_s16le",
                str(silence_wav),
            ]
        )

    concat_list = tmp_dir / "concat.txt"
    entries: list[str] = []
    offsets: list[tuple[Path, float, float]] = []
    cursor = 0.0

    for idx, norm_wav in enumerate(norm_files):
        dur = durations[idx]
        entries.append(f"file '{norm_wav}'")
        offsets.append((norm_wav, cursor, dur))
        cursor += dur
        if pause_ms > 0 and idx < len(norm_files) - 1:
            entries.append(f"file '{silence_wav}'")
            cursor += pause_sec

    concat_list.write_text("\n".join(entries) + "\n", encoding="utf-8")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    ext = out_path.suffix.lower()
    codec_args = ["-c:a", "pcm_s16le"] if ext == ".wav" else ["-c:a", "libmp3lame", "-b:a", "192k"]
    run_cmd(
        [
            "ffmpeg",
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-ar",
            str(sample_rate),
            "-ac",
            "2",
            *codec_args,
            str(out_path),
        ]
    )
    return offsets


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate VENOM voiceover using Fish Audio REST API (strictly s2.1-pro-free)."
    )
    src_group = parser.add_mutually_exclusive_group(required=True)
    src_group.add_argument("--text", help="Direct narration text (supports inline [emotion] tags)")
    src_group.add_argument("--input-file", type=Path, help="Path to narration text file")
    src_group.add_argument("--stdin", action="store_true", help="Read narration text from stdin")

    parser.add_argument("--out", required=True, type=Path, help="Output audio path (.wav or .mp3)")
    parser.add_argument(
        "--voice",
        default="rajnish",
        help=f"Voice preset ({', '.join(VOICE_PRESETS)}) or Fish Audio reference_id",
    )
    parser.add_argument(
        "--model",
        default=ENFORCED_MODEL,
        help="Must remain s2.1-pro-free (enforced by harness guardrail)",
    )
    parser.add_argument("--sample-rate", type=int, default=44100)
    parser.add_argument("--speed", type=float, default=0.98, help="Prosody speed multiplier")
    parser.add_argument("--volume", type=float, default=0.0, help="Prosody volume offset dB")
    parser.add_argument("--chunk-length", type=int, default=200, help="API chunk_length (100-300)")
    parser.add_argument("--max-chunk-chars", type=int, default=650, help="Max text chars per API call")
    parser.add_argument("--pause-ms", type=int, default=220, help="Inter-chunk pause in milliseconds")
    parser.add_argument("--temperature", type=float, default=0.7)
    parser.add_argument("--top-p", type=float, default=0.8)
    parser.add_argument("--no-normalize", action="store_true", help="Disable Fish text normalization")
    parser.add_argument("--srt-out", type=Path, help="Output SRT path (default: <out>.srt)")
    parser.add_argument(
        "--captions-out",
        type=Path,
        help="Output @remotion/captions JSON path (default: <out>.captions.json)",
    )
    parser.add_argument("--env-file", type=Path, default=DEFAULT_ENV_PATH)
    args = parser.parse_args()

    if args.model != ENFORCED_MODEL:
        print(
            f"Refusing non-free model '{args.model}'. Only '{ENFORCED_MODEL}' is permitted.",
            file=sys.stderr,
        )
        return 2

    if args.text is not None:
        raw_text = args.text
    elif args.input_file is not None:
        raw_text = args.input_file.read_text(encoding="utf-8")
    else:
        raw_text = sys.stdin.read()

    api_key = require_env_key("Fish_Audio", args.env_file)
    reference_id = resolve_voice_id(args.voice)
    chunks = split_text_chunks(raw_text, args.max_chunk_chars)

    srt_path = args.srt_out or args.out.with_suffix(".srt")
    captions_path = args.captions_out or args.out.with_name(f"{args.out.stem}.captions.json")

    with tempfile.TemporaryDirectory(prefix="fish_tts_") as tmp:
        tmp_dir = Path(tmp)
        raw_chunk_paths: list[Path] = []
        for idx, chunk_text in enumerate(chunks):
            audio_bytes = call_fish_tts(
                api_key=api_key,
                text=chunk_text,
                reference_id=reference_id,
                audio_format="wav",
                sample_rate=args.sample_rate,
                speed=args.speed,
                volume=args.volume,
                chunk_length=args.chunk_length,
                temperature=args.temperature,
                top_p=args.top_p,
                normalize=not args.no_normalize,
            )
            chunk_file = tmp_dir / f"raw_{idx:03d}.wav"
            chunk_file.write_bytes(audio_bytes)
            raw_chunk_paths.append(chunk_file)

        chunk_timeline = concatenate_audio_chunks(
            raw_chunk_paths,
            args.out,
            sample_rate=args.sample_rate,
            pause_ms=args.pause_ms,
            tmp_dir=tmp_dir,
        )

        all_captions: list[dict[str, Any]] = []
        for idx, (norm_wav, offset_sec, dur_sec) in enumerate(chunk_timeline):
            spoken_words = strip_emotion_tags(chunks[idx]).split()
            spans = detect_speech_spans(norm_wav, dur_sec)
            chunk_captions = align_words_to_spans(spoken_words, spans, offset_sec)
            if chunk_captions and all_captions and not chunk_captions[0]["text"].startswith(" "):
                chunk_captions[0]["text"] = " " + chunk_captions[0]["text"]
            all_captions.extend(chunk_captions)

    total_duration = probe_duration_sec(args.out)
    srt_path.parent.mkdir(parents=True, exist_ok=True)
    srt_path.write_text(build_srt(all_captions), encoding="utf-8")
    write_json_atomic(captions_path, all_captions)

    import json

    print(
        json.dumps(
            {
                "model": ENFORCED_MODEL,
                "voice_id": reference_id,
                "audio_path": str(args.out),
                "srt_path": str(srt_path),
                "captions_json_path": str(captions_path),
                "duration_sec": round(total_duration, 3),
                "chunks": len(chunks),
                "word_count": len(all_captions),
            },
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
