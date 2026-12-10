"""Wikipedia & Wikimedia Commons media search, license filter, and asset downloader."""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path
from typing import Any

import requests

from env_utils import read_json_or_default, slugify, write_json_atomic

COMMONS_API = "https://commons.wikimedia.org/w/api.php"
WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php"
USER_AGENT = "VenomYouTubeHarness/1.0 (https://github.com/lukan-lawslaf/Videos)"
HTML_TAG_RE = re.compile(r"<[^>]+>")


def clean_html(raw: str | None) -> str:
    """Strip HTML tags and unescape entities in MediaWiki extmetadata fields."""
    if not raw:
        return ""
    return re.sub(r"\s+", " ", html.unescape(HTML_TAG_RE.sub(" ", raw))).strip()


def classify_license(short_name: str, license_url: str) -> tuple[bool, bool]:
    """Return (monetization_safe, share_alike_required) for Wikimedia licenses."""
    combined = f"{short_name} {license_url}".lower()
    if any(bad in combined for bad in ("by-nc", "non-commercial", "noncommercial", "fair use", "copyrighted", "by-nd")):
        return False, False
    if any(sa in combined for sa in ("by-sa", "gfdl", "share-alike")):
        return True, True
    if any(free in combined for free in ("public domain", "pd", "cc0", "cc-by", "cc by")):
        return True, False
    return False, False


def fetch_wikipedia_page_files(page_title: str, limit: int) -> list[str]:
    """Resolve File:... titles embedded on a Wikipedia article."""
    resp = requests.get(
        WIKIPEDIA_API,
        headers={"User-Agent": USER_AGENT},
        params={
            "action": "query",
            "titles": page_title,
            "prop": "images",
            "imlimit": max(limit * 3, 25),
            "format": "json",
        },
        timeout=30,
    )
    resp.raise_for_status()
    pages = resp.json().get("query", {}).get("pages", {})
    titles: list[str] = []
    for page in pages.values():
        for img in page.get("images", []):
            title = img.get("title", "")
            low = title.lower()
            if any(skip in low for skip in ("commons-logo", "icon", "flag_of_", "ambox", "symbol_")):
                continue
            if low.endswith((".jpg", ".jpeg", ".png", ".webp", ".svg")):
                titles.append(title)
    return titles[: max(limit * 2, 15)]


def query_commons_media(
    query: str | None,
    wiki_page: str | None,
    min_width: int,
    iiurlwidth: int,
    limit: int,
    commercial_only: bool,
) -> list[dict[str, Any]]:
    """Search Wikimedia Commons or inspect Wikipedia page files with full license metadata."""
    params: dict[str, Any] = {
        "action": "query",
        "prop": "imageinfo",
        "iiprop": "url|size|mime|extmetadata",
        "iiurlwidth": iiurlwidth,
        "format": "json",
    }
    if wiki_page:
        file_titles = fetch_wikipedia_page_files(wiki_page, limit)
        if not file_titles:
            return []
        params["titles"] = "|".join(file_titles)
    else:
        params["generator"] = "search"
        params["gsrsearch"] = query
        params["gsrnamespace"] = 6
        params["gsrlimit"] = max(limit * 3, 20)

    resp = requests.get(
        COMMONS_API,
        headers={"User-Agent": USER_AGENT},
        params=params,
        timeout=30,
    )
    resp.raise_for_status()
    pages = resp.json().get("query", {}).get("pages", {})

    curated: list[dict[str, Any]] = []
    for page in pages.values():
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        width = int(info.get("width") or 0)
        height = int(info.get("height") or 0)
        mime = str(info.get("mime") or "")
        if not mime.startswith("image/"):
            continue
        if width < min_width and mime != "image/svg+xml":
            continue

        ext = info.get("extmetadata") or {}
        lic_short = clean_html(ext.get("LicenseShortName", {}).get("value"))
        lic_url = clean_html(ext.get("LicenseUrl", {}).get("value"))
        artist = clean_html(ext.get("Artist", {}).get("value")) or "Wikimedia Commons Contributor"
        credit = clean_html(ext.get("Credit", {}).get("value"))
        desc_url = info.get("descriptionurl") or ""
        download_url = info.get("thumburl") or info.get("url")
        if not download_url:
            continue

        safe, share_alike = classify_license(lic_short, lic_url)
        if commercial_only and not safe:
            continue

        title = page.get("title", "File:Unknown")
        curated.append(
            {
                "title": title,
                "width": width,
                "height": height,
                "mime": mime,
                "license": lic_short or "Unknown",
                "license_url": lic_url,
                "artist": artist,
                "credit": credit,
                "monetization_safe": safe,
                "share_alike_required": share_alike,
                "page_url": desc_url,
                "download_url": download_url,
                "original_url": info.get("url"),
                "attribution": f"Image: {title.removeprefix('File:')} by {artist} ({desc_url}) — License: {lic_short}",
            }
        )
        if len(curated) >= limit:
            break
    return curated


def download_asset(item: dict[str, Any], out_dir: Path) -> Path:
    """Download image locally and update attribution.json."""
    url = item["download_url"]
    suffix = Path(url.split("?")[0]).suffix.lower()
    if suffix not in {".jpg", ".jpeg", ".png", ".webp", ".svg"}:
        suffix = ".png" if "png" in item.get("mime", "") else ".jpg"

    clean_title = item["title"].removeprefix("File:")
    stem = Path(clean_title).stem
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / f"{slugify(stem)}{suffix}"

    resp = requests.get(url, headers={"User-Agent": USER_AGENT}, timeout=60)
    resp.raise_for_status()
    out_path.write_bytes(resp.content)

    attr_path = out_dir / "attribution.json"
    registry: list[dict[str, Any]] = read_json_or_default(attr_path, [])
    entry = {
        "source": "wikimedia_commons",
        "title": item["title"],
        "artist": item["artist"],
        "license": item["license"],
        "license_url": item["license_url"],
        "monetization_safe": item["monetization_safe"],
        "share_alike_required": item["share_alike_required"],
        "page_url": item["page_url"],
        "local_file": str(out_path),
        "attribution": item["attribution"],
    }
    registry = [r for r in registry if r.get("title") != entry["title"]]
    registry.append(entry)
    write_json_atomic(attr_path, registry)
    return out_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Search & download CC-verified Wikipedia/Wikimedia images.")
    parser.add_argument("--query", help="Wikimedia Commons keyword query")
    parser.add_argument("--wiki-page", help="Exact English Wikipedia article title to pull images from")
    parser.add_argument("--min-width", type=int, default=900, help="Minimum source image width in px")
    parser.add_argument("--target-width", type=int, default=1920, help="Scaled thumbnail width to download")
    parser.add_argument("--limit", type=int, default=6)
    parser.add_argument("--pick", type=int, default=0, help="Download top N results (0 = search only)")
    parser.add_argument("--out-dir", type=Path, default=Path("public/media/wikimedia"))
    parser.add_argument("--allow-restricted", action="store_true", help="Include NC/ND/unverified licenses")
    args = parser.parse_args()

    if not args.query and not args.wiki_page:
        parser.error("Provide --query or --wiki-page")

    results = query_commons_media(
        query=args.query,
        wiki_page=args.wiki_page,
        min_width=args.min_width,
        iiurlwidth=args.target_width,
        limit=args.limit,
        commercial_only=not args.allow_restricted,
    )

    downloaded: list[str] = []
    if args.pick > 0:
        for item in results[: args.pick]:
            saved = download_asset(item, args.out_dir)
            downloaded.append(str(saved))

    print(json.dumps({"count": len(results), "downloaded": downloaded, "results": results}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
