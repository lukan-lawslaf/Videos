"""Shared OAuth and configuration helpers for YouTube Data API v3 scripts."""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_CLIENT_SECRET = PROJECT_ROOT / "client_secret.json"
DEFAULT_TOKEN_PATH = PROJECT_ROOT / "youtube_token.json"

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]


def load_client_secret(path: Path = DEFAULT_CLIENT_SECRET) -> dict[str, Any]:
    """Load the 'installed' (or 'web') OAuth client config from client_secret.json."""
    if not path.exists():
        raise FileNotFoundError(f"Missing OAuth client config: {path}")
    data = json.loads(path.read_text(encoding="utf-8"))
    if "installed" in data:
        return data["installed"]
    if "web" in data:
        return data["web"]
    raise ValueError("Unsupported client_secret.json format (expected 'installed' key)")


def load_token(path: Path = DEFAULT_TOKEN_PATH) -> dict[str, Any]:
    """Load saved OAuth token JSON."""
    if not path.exists():
        raise FileNotFoundError(
            f"Missing YouTube token file: {path}. Run `python3 scripts/youtube_auth.py` first."
        )
    return json.loads(path.read_text(encoding="utf-8"))


def save_token(token_data: dict[str, Any], path: Path = DEFAULT_TOKEN_PATH) -> None:
    """Persist OAuth token JSON with 0600 permissions."""
    if "expires_in" in token_data and "expires_at" not in token_data:
        token_data["expires_at"] = int(time.time()) + int(token_data["expires_in"])
    path.write_text(json.dumps(token_data, indent=2) + "\n", encoding="utf-8")
    os.chmod(path, 0o600)


def post_token_request(token_uri: str, params: dict[str, str]) -> dict[str, Any]:
    """Send an x-www-form-urlencoded request to Google's OAuth token endpoint."""
    body = urllib.parse.urlencode(params).encode("utf-8")
    req = urllib.request.Request(
        token_uri,
        data=body,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        detail = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"OAuth token request failed ({err.code}): {detail}") from err


def get_valid_access_token(
    client_secret_path: Path = DEFAULT_CLIENT_SECRET,
    token_path: Path = DEFAULT_TOKEN_PATH,
) -> str:
    """Return a valid access token, refreshing via refresh_token if expired."""
    token_data = load_token(token_path)
    now = int(time.time())
    if token_data.get("access_token") and int(token_data.get("expires_at", 0)) > now + 60:
        return str(token_data["access_token"])

    refresh_token = token_data.get("refresh_token")
    if not refresh_token:
        raise RuntimeError(
            "Saved token has no refresh_token. Re-run `python3 scripts/youtube_auth.py`."
        )

    client = load_client_secret(client_secret_path)
    refreshed = post_token_request(
        client["token_uri"],
        {
            "client_id": client["client_id"],
            "client_secret": client["client_secret"],
            "refresh_token": refresh_token,
            "grant_type": "refresh_token",
        },
    )
    token_data["access_token"] = refreshed["access_token"]
    token_data["expires_in"] = refreshed.get("expires_in", 3600)
    token_data["expires_at"] = now + int(token_data["expires_in"])
    if "scope" in refreshed:
        token_data["scope"] = refreshed["scope"]
    save_token(token_data, token_path)
    return str(token_data["access_token"])
