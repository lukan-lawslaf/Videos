"""Resumable video uploader for YouTube Data API v3."""

from __future__ import annotations

import argparse
import json
import mimetypes
import sys
import urllib.error
import urllib.request
from pathlib import Path

from youtube_common import (
    DEFAULT_CLIENT_SECRET,
    DEFAULT_TOKEN_PATH,
    get_valid_access_token,
)

CHUNK_SIZE = 8 * 1024 * 1024  # 8 MiB (must be a multiple of 256 KiB)


def start_resumable_session(
    access_token: str,
    metadata: dict,
    file_size: int,
    mime_type: str,
) -> str:
    """Initiate a resumable YouTube upload session and return the upload URI."""
    body = json.dumps(metadata).encode("utf-8")
    req = urllib.request.Request(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        data=body,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Length": str(file_size),
            "X-Upload-Content-Type": mime_type,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            upload_url = resp.headers.get("Location")
            if not upload_url:
                raise RuntimeError("YouTube upload init response missing Location header")
            return upload_url
    except urllib.error.HTTPError as err:
        detail = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Failed to start upload ({err.code}): {detail}") from err


def upload_chunks(upload_url: str, video_path: Path, mime_type: str) -> dict:
    """Upload the video file in resumable chunks and return the created video resource."""
    total_size = video_path.stat().st_size
    if total_size == 0:
        raise ValueError(f"Cannot upload empty file: {video_path}")

    with video_path.open("rb") as fh:
        offset = 0
        while offset < total_size:
            chunk = fh.read(CHUNK_SIZE)
            end = offset + len(chunk) - 1
            req = urllib.request.Request(
                upload_url,
                data=chunk,
                headers={
                    "Content-Length": str(len(chunk)),
                    "Content-Range": f"bytes {offset}-{end}/{total_size}",
                    "Content-Type": mime_type,
                },
                method="PUT",
            )
            try:
                with urllib.request.urlopen(req, timeout=120) as resp:
                    return json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as err:
                if err.code == 308:
                    offset += len(chunk)
                    pct = int((offset / total_size) * 100)
                    print(f"Uploaded {offset}/{total_size} bytes ({pct}%)", flush=True)
                    continue
                detail = err.read().decode("utf-8", errors="replace")
                raise RuntimeError(f"Chunk upload failed ({err.code}): {detail}") from err

    raise RuntimeError("Upload loop finished without receiving final video response")


def upload_thumbnail(access_token: str, video_id: str, thumb_path: Path) -> None:
    """Attach a custom thumbnail to an uploaded video."""
    mime_type = mimetypes.guess_type(thumb_path.name)[0] or "image/png"
    data = thumb_path.read_bytes()
    req = urllib.request.Request(
        f"https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId={video_id}&uploadType=media",
        data=data,
        headers={
            "Authorization": f"Bearer {access_token}",
            "Content-Type": mime_type,
            "Content-Length": str(len(data)),
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30):
            pass
    except urllib.error.HTTPError as err:
        detail = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Thumbnail upload failed ({err.code}): {detail}") from err


def main() -> int:
    parser = argparse.ArgumentParser(description="Upload a video or Short to YouTube.")
    parser.add_argument("--file", required=True, type=Path, help="Path to .mp4/.mov video file")
    parser.add_argument("--title", required=True, help="Video title (max 100 chars)")
    parser.add_argument("--description", default="", help="Video description")
    parser.add_argument("--description-file", type=Path, default=None, help="Read description from file")
    parser.add_argument("--tags", default="", help="Comma-separated tags")
    parser.add_argument("--category-id", default="22", help="YouTube category ID (default: 22)")
    parser.add_argument(
        "--privacy",
        choices=["private", "unlisted", "public"],
        default="private",
        help="Privacy status (note: unverified Google Cloud apps lock uploads to private)",
    )
    parser.add_argument("--shorts", action="store_true", help="Tag description with #Shorts")
    parser.add_argument("--thumbnail", type=Path, help="Optional custom thumbnail image")
    parser.add_argument("--made-for-kids", action="store_true", help="Mark as made for kids")
    parser.add_argument("--client-secret", type=Path, default=DEFAULT_CLIENT_SECRET)
    parser.add_argument("--token", type=Path, default=DEFAULT_TOKEN_PATH)
    args = parser.parse_args()

    video_path: Path = args.file
    if not video_path.exists():
        print(f"Video file not found: {video_path}", file=sys.stderr)
        return 1

    description = args.description_file.read_text(encoding="utf-8").strip() if args.description_file else args.description
    if args.shorts and "#shorts" not in description.lower():
        description = f"{description}\n\n#Shorts".strip()

    if len(description) > 4900:
        print(
            f"Description too long ({len(description)} chars). YouTube Data API limits descriptions to 5,000 chars (keep <= 4900).",
            file=sys.stderr,
        )
        return 2
    if "<" in args.title or ">" in args.title or "<" in description or ">" in description:
        print("YouTube metadata cannot contain '<' or '>' characters.", file=sys.stderr)
        return 2

    tags = [t.strip() for t in args.tags.split(",") if t.strip()]
    if args.shorts and not any(t.lower() == "shorts" for t in tags):
        tags.append("Shorts")

    metadata = {
        "snippet": {
            "title": args.title[:100],
            "description": description,
            "tags": tags,
            "categoryId": args.category_id,
        },
        "status": {
            "privacyStatus": args.privacy,
            "selfDeclaredMadeForKids": args.made_for_kids,
        },
    }

    access_token = get_valid_access_token(args.client_secret, args.token)
    mime_type = mimetypes.guess_type(video_path.name)[0] or "video/mp4"
    upload_url = start_resumable_session(
        access_token, metadata, video_path.stat().st_size, mime_type
    )
    video = upload_chunks(upload_url, video_path, mime_type)

    video_id = video["id"]
    actual_privacy = video.get("status", {}).get("privacyStatus", args.privacy)
    if args.thumbnail:
        if not args.thumbnail.exists():
            print(f"Warning: thumbnail not found: {args.thumbnail}", file=sys.stderr)
        else:
            upload_thumbnail(access_token, video_id, args.thumbnail)

    url = (
        f"https://youtube.com/shorts/{video_id}"
        if args.shorts
        else f"https://youtu.be/{video_id}"
    )
    print(json.dumps({"id": video_id, "url": url, "privacy": actual_privacy}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
