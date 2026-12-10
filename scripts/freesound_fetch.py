"""Freesound REST API v2 search and commercial-safe audio downloader."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

import requests

from env_utils import (
    DEFAULT_ENV_PATH,
    read_json_or_default,
    require_env_key,
    slugify,
    write_json_atomic,
)

FREESOUND_SEARCH_URL = "https://freesound.org/apiv2/search/text/"
FREESOUND_SOUND_URL = "https://freesound.org/apiv2/sounds/{sound_id}/"
DEFAULT_FIELDS = "id,name,duration,username,license,url,tags,previews,description"


def is_monetization_safe_license(license_url: str) -> tuple[bool, bool]:
    """Return (allowed_for_monetized_youtube, requires_share_alike)."""
    low = (license_url or "").lower()
    if "noncommercial" in low or "/by-nc" in low:
        return False, False
    if "noderivs" in low or "/by-nd" in low:
        return False, False
    if "sampling+" in low:
        return False, False
    if "publicdomain/zero" in low or "/cc0/" in low:
        return True, False
    if "/licenses/by/" in low:
        return True, False
    if "/licenses/by-sa/" in low:
        return True, True
    return False, False


def format_attribution(item: dict[str, Any]) -> str:
    """Create a YouTube-ready Creative Commons credit string."""
    name = item.get("name", "Untitled")
    user = item.get("username", "Unknown")
    url = item.get("url", "")
    lic = item.get("license", "")
    return f"Audio: '{name}' by {user} ({url}) — License: {lic}"


def search_freesound(
    api_key: str,
    query: str,
    min_dur: float | None,
    max_dur: float | None,
    sort: str,
    limit: int,
    commercial_only: bool,
) -> list[dict[str, Any]]:
    """Query Freesound APIv2 text search and filter licenses."""
    filters: list[str] = []
    if min_dur is not None or max_dur is not None:
        lo = f"{min_dur:.2f}" if min_dur is not None else "0"
        hi = f"{max_dur:.2f}" if max_dur is not None else "*"
        filters.append(f"duration:[{lo} TO {hi}]")

    params: dict[str, Any] = {
        "query": query,
        "sort": sort,
        "page_size": max(limit * 2, 15),
        "fields": DEFAULT_FIELDS,
    }
    if filters:
        params["filter"] = " ".join(filters)

    resp = requests.get(
        FREESOUND_SEARCH_URL,
        headers={"Authorization": f"Token {api_key}"},
        params=params,
        timeout=30,
    )
    resp.raise_for_status()
    raw_results = resp.json().get("results", [])

    curated: list[dict[str, Any]] = []
    for item in raw_results:
        allowed, share_alike = is_monetization_safe_license(item.get("license", ""))
        if commercial_only and not allowed:
            continue
        item["monetization_safe"] = allowed
        item["share_alike_required"] = share_alike
        item["attribution"] = format_attribution(item)
        curated.append(item)
        if len(curated) >= limit:
            break
    return curated


def fetch_sound_by_id(api_key: str, sound_id: int) -> dict[str, Any]:
    """Fetch full metadata for a specific Freesound sound ID."""
    resp = requests.get(
        FREESOUND_SOUND_URL.format(sound_id=sound_id),
        headers={"Authorization": f"Token {api_key}"},
        params={"fields": DEFAULT_FIELDS},
        timeout=30,
    )
    resp.raise_for_status()
    item = resp.json()
    allowed, share_alike = is_monetization_safe_license(item.get("license", ""))
    item["monetization_safe"] = allowed
    item["share_alike_required"] = share_alike
    item["attribution"] = format_attribution(item)
    return item


def download_preview(item: dict[str, Any], out_dir: Path, prefix: str = "") -> Path:
    """Download highest-quality MP3/OGG preview (no OAuth2 required) and log attribution."""
    previews = item.get("previews") or {}
    url = (
        previews.get("preview-hq-mp3")
        or previews.get("preview-hq-ogg")
        or previews.get("preview-lq-mp3")
    )
    if not url:
        raise RuntimeError(f"Sound {item.get('id')} has no downloadable preview URLs")

    ext = ".ogg" if url.endswith(".ogg") else ".mp3"
    base_name = slugify(f"{prefix}-{item.get('id')}-{item.get('name', 'sound')}" if prefix else f"{item.get('id')}-{item.get('name', 'sound')}")
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{base_name}{ext}"

    resp = requests.get(url, timeout=60)
    resp.raise_for_status()
    out_path.write_bytes(resp.content)

    attr_path = out_dir / "attribution.json"
    registry: list[dict[str, Any]] = read_json_or_default(attr_path, [])
    entry = {
        "source": "freesound",
        "id": item.get("id"),
        "name": item.get("name"),
        "username": item.get("username"),
        "duration_sec": item.get("duration"),
        "license": item.get("license"),
        "monetization_safe": item.get("monetization_safe"),
        "share_alike_required": item.get("share_alike_required"),
        "url": item.get("url"),
        "local_file": str(out_path),
        "attribution": item.get("attribution"),
    }
    registry = [r for r in registry if r.get("id") != entry["id"]]
    registry.append(entry)
    write_json_atomic(attr_path, registry)
    return out_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Search and download CC-safe Freesound audio.")
    parser.add_argument("--query", help="Freesound search query")
    parser.add_argument("--sound-id", type=int, help="Download a specific Freesound sound ID")
    parser.add_argument("--duration-min", type=float, default=None)
    parser.add_argument("--duration-max", type=float, default=None)
    parser.add_argument(
        "--sort",
        default="score",
        choices=["score", "rating_desc", "downloads_desc", "duration_asc", "duration_desc"],
    )
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--pick", type=int, default=0, help="Download top N search results (0 = search only)")
    parser.add_argument("--out-dir", type=Path, default=Path("public/audio/freesound"))
    parser.add_argument("--prefix", default="", help="Optional filename prefix (e.g. sfx or music)")
    parser.add_argument(
        "--allow-noncommercial",
        action="store_true",
        help="Include CC BY-NC / ND sounds (NOT safe for monetized YouTube uploads)",
    )
    parser.add_argument("--env-file", type=Path, default=DEFAULT_ENV_PATH)
    args = parser.parse_args()

    if not args.query and args.sound_id is None:
        parser.error("Provide either --query or --sound-id")

    api_key = require_env_key("freesound_api", args.env_file)
    commercial_only = not args.allow_noncommercial

    if args.sound_id is not None:
        item = fetch_sound_by_id(api_key, args.sound_id)
        if commercial_only and not item["monetization_safe"]:
            print(
                f"Rejected sound {args.sound_id}: license '{item.get('license')}' is not monetization-safe.",
                file=sys.stderr,
            )
            return 2
        saved = download_preview(item, args.out_dir, args.prefix)
        print(json.dumps({"downloaded": [str(saved)], "item": item}, indent=2))
        return 0

    results = search_freesound(
        api_key=api_key,
        query=args.query,
        min_dur=args.duration_min,
        max_dur=args.duration_max,
        sort=args.sort,
        limit=args.limit,
        commercial_only=commercial_only,
    )

    downloaded: list[str] = []
    if args.pick > 0:
        for item in results[: args.pick]:
            saved = download_preview(item, args.out_dir, args.prefix)
            downloaded.append(str(saved))

    compact = [
        {
            "id": r["id"],
            "name": r["name"],
            "duration": round(float(r.get("duration", 0)), 2),
            "username": r.get("username"),
            "license": r.get("license"),
            "share_alike_required": r.get("share_alike_required"),
            "url": r.get("url"),
            "attribution": r.get("attribution"),
        }
        for r in results
    ]
    print(json.dumps({"count": len(compact), "downloaded": downloaded, "results": compact}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
