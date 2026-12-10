"""One-time Google OAuth setup to authorize YouTube channel uploads."""

from __future__ import annotations

import argparse
import http.server
import json
import secrets
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from youtube_common import (
    DEFAULT_CLIENT_SECRET,
    DEFAULT_TOKEN_PATH,
    SCOPES,
    load_client_secret,
    post_token_request,
    save_token,
)


def build_auth_url(client: dict, redirect_uri: str, state: str) -> str:
    """Construct the Google OAuth 2.0 authorization URL."""
    params = {
        "client_id": client["client_id"],
        "redirect_uri": redirect_uri,
        "response_type": "code",
        "scope": " ".join(SCOPES),
        "access_type": "offline",
        "prompt": "consent",
        "include_granted_scopes": "true",
        "state": state,
    }
    return f"{client['auth_uri']}?{urllib.parse.urlencode(params)}"


def wait_for_callback(port: int, expected_state: str, timeout_s: int) -> str:
    """Run a one-shot local HTTP server to capture the OAuth authorization code."""
    result: dict[str, str | None] = {"code": None, "error": None}

    class CallbackHandler(http.server.BaseHTTPRequestHandler):
        def do_GET(self) -> None:  # noqa: N802
            parsed = urllib.parse.urlparse(self.path)
            qs = urllib.parse.parse_qs(parsed.query)
            if "error" in qs:
                result["error"] = qs["error"][0]
                msg = f"Authorization failed: {result['error']}. You can close this tab."
            elif qs.get("state", [""])[0] != expected_state:
                result["error"] = "OAuth state mismatch"
                msg = "State mismatch. Please retry authorization."
            elif "code" in qs:
                result["code"] = qs["code"][0]
                msg = "YouTube authorization complete! You can close this tab and return to Antigravity."
            else:
                msg = "Missing authorization code."

            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(f"<html><body><h2>{msg}</h2></body></html>".encode("utf-8"))

        def log_message(self, format: str, *args: object) -> None:
            return

    server = http.server.HTTPServer(("127.0.0.1", port), CallbackHandler)
    server.timeout = timeout_s
    try:
        while result["code"] is None and result["error"] is None:
            server.handle_request()
            if result["code"] is None and result["error"] is None:
                # handle_request timed out without receiving a request
                raise TimeoutError(f"Timed out after {timeout_s}s waiting for OAuth callback")
    finally:
        server.server_close()

    if result["error"]:
        raise RuntimeError(f"OAuth callback error: {result['error']}")
    assert result["code"] is not None
    return result["code"]


def extract_code_from_input(raw: str) -> str:
    """Accept either a full redirect URL or a bare authorization code."""
    text = raw.strip()
    if text.startswith("http://") or text.startswith("https://"):
        qs = urllib.parse.parse_qs(urllib.parse.urlparse(text).query)
        if "code" not in qs:
            raise ValueError("No 'code' parameter found in the pasted URL")
        return qs["code"][0]
    return text


def fetch_channel_info(access_token: str) -> dict:
    """Verify the authorized YouTube channel using channels.list(mine=true)."""
    req = urllib.request.Request(
        "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true",
        headers={"Authorization": f"Bearer {access_token}"},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        detail = err.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Failed to read YouTube channel ({err.code}): {detail}") from err


def main() -> int:
    parser = argparse.ArgumentParser(description="Authorize YouTube Data API v3 access.")
    parser.add_argument("--client-secret", type=Path, default=DEFAULT_CLIENT_SECRET)
    parser.add_argument("--token-out", type=Path, default=DEFAULT_TOKEN_PATH)
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--timeout", type=int, default=300)
    parser.add_argument("--manual", action="store_true", help="Paste redirect URL or code manually")
    parser.add_argument("--code", help="Exchange an authorization code or redirect URL directly")
    args = parser.parse_args()

    client = load_client_secret(args.client_secret)
    redirect_uri = f"http://localhost:{args.port}"
    state = secrets.token_urlsafe(16)
    auth_url = build_auth_url(client, redirect_uri, state)

    if args.code:
        code = extract_code_from_input(args.code)
    elif args.manual:
        print("Open this URL in your browser and authorize your YouTube channel:\n")
        print(auth_url)
        print("\nAfter approving, paste the full localhost URL (or code) here:")
        code = extract_code_from_input(input("> "))
    else:
        print("Open this URL in your browser to connect your YouTube channel:\n", flush=True)
        print(auth_url, flush=True)
        print(f"\nWaiting up to {args.timeout}s on {redirect_uri} ...", flush=True)
        code = wait_for_callback(args.port, state, args.timeout)

    token_data = post_token_request(
        client["token_uri"],
        {
            "code": code,
            "client_id": client["client_id"],
            "client_secret": client["client_secret"],
            "redirect_uri": redirect_uri,
            "grant_type": "authorization_code",
        },
    )
    save_token(token_data, args.token_out)

    info = fetch_channel_info(token_data["access_token"])
    items = info.get("items", [])
    if not items:
        print(
            "Token saved, but no YouTube channel was returned for this Google account.",
            file=sys.stderr,
        )
        return 1

    channel = items[0]
    title = channel["snippet"]["title"]
    channel_id = channel["id"]
    print(f"\nConnected YouTube channel: {title} ({channel_id})")
    print(f"Saved credentials to: {args.token_out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
