"""Shared environment, redaction, text, and atomic state helpers for VENOM scripts."""

from __future__ import annotations

import json
import os
import re
import subprocess
import tempfile
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_ENV_PATH = PROJECT_ROOT / ".env"

EMOTION_TAG_RE = re.compile(r"\[[^\]]+\]")


def load_dotenv(env_path: Path = DEFAULT_ENV_PATH) -> dict[str, str]:
    """Parse key=value pairs from .env without mutating global logging or printing values."""
    values: dict[str, str] = {}
    if not env_path.exists():
        return values
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip()
        if len(val) >= 2 and ((val[0] == val[-1] == '"') or (val[0] == val[-1] == "'")):
            val = val[1:-1]
        if key:
            values[key] = val
    return values


def require_env_key(key: str, env_path: Path = DEFAULT_ENV_PATH) -> str:
    """Resolve a secret key from process env first, then .env; raise without echoing value."""
    env_val = os.environ.get(key, "").strip()
    if env_val:
        return env_val
    file_vals = load_dotenv(env_path)
    file_val = file_vals.get(key, "").strip()
    if file_val:
        return file_val
    raise RuntimeError(f"Missing required secret key '{key}' in environment or {env_path}")


def slugify(text: str, max_len: int = 64) -> str:
    """Create a filesystem-safe ASCII slug."""
    cleaned = re.sub(r"[^a-zA-Z0-9]+", "-", text.lower()).strip("-")
    if not cleaned:
        return "asset"
    return cleaned[:max_len].strip("-") or "asset"


def strip_emotion_tags(text: str) -> str:
    """Remove Fish Audio inline [emotion/direction] tags for clean caption rendering."""
    without_tags = EMOTION_TAG_RE.sub(" ", text)
    return re.sub(r"\s+", " ", without_tags).strip()


def write_json_atomic(path: Path, data: Any) -> None:
    """Atomically write JSON to disk using a temp file in the destination directory."""
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(payload)
        os.replace(tmp_path, path)
    finally:
        if tmp_path.exists():
            tmp_path.unlink(missing_ok=True)


def read_json_or_default(path: Path, default: Any) -> Any:
    """Read JSON from disk or return default if missing."""
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def run_cmd(args: list[str], check: bool = True) -> subprocess.CompletedProcess[str]:
    """Run a subprocess with argument list (no shell interpolation)."""
    return subprocess.run(args, capture_output=True, text=True, check=check)


def probe_duration_sec(media_path: Path) -> float:
    """Measure exact media duration in seconds using ffprobe."""
    proc = run_cmd(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ]
    )
    raw = proc.stdout.strip()
    if not raw:
        raise RuntimeError(f"ffprobe returned empty duration for {media_path}")
    return float(raw)
