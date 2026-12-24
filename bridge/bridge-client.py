#!/usr/bin/env python3
"""Bridge CLI client (Python stdlib only — for AI agents and skill scripts).

    python bridge-client.py health
    python bridge-client.py studios
    python bridge-client.py tools
    python bridge-client.py luau "return game.PlaceId" --dm Edit
    python bridge-client.py luau-file probe.luau --dm Server
    python bridge-client.py play start|stop|state
    python bridge-client.py console
    python bridge-client.py screenshot
    python bridge-client.py tool execute_luau '{"code":"return 1","datamodel_type":"Edit"}'
    python bridge-client.py playtest --seconds 8

Options: --url http://127.0.0.1:48741  --token TOKEN
Token defaults: BRIDGE_TOKEN env, then token.txt next to this file.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent


def load_token(explicit: str | None) -> str:
    if explicit:
        return explicit
    if os.environ.get("BRIDGE_TOKEN"):
        return os.environ["BRIDGE_TOKEN"]
    try:
        return (HERE / "token.txt").read_text(encoding="utf-8").strip()
    except OSError:
        return ""


def api(base: str, token: str, path: str, method: str = "GET", body: dict | None = None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(
        base + path, data=data, method=method,
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"},
    )
    with urllib.request.urlopen(req, timeout=70) as resp:
        text = resp.read().decode("utf-8", errors="replace")
    try:
        return json.loads(text)
    except ValueError:
        return text


def show(obj) -> None:
    print(obj if isinstance(obj, str) else json.dumps(obj, indent=2))


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("cmd")
    ap.add_argument("rest", nargs="*")
    ap.add_argument("--url", default=os.environ.get("BRIDGE_URL", "http://127.0.0.1:48741"))
    ap.add_argument("--token", default=None)
    ap.add_argument("--dm", default="Edit", choices=["Edit", "Client", "Server"])
    ap.add_argument("--seconds", type=int, default=8)
    a = ap.parse_args()
    base = a.url.rstrip("/")
    token = load_token(a.token)

    try:
        if a.cmd == "health":
            show(api(base, token, "/health"))
        elif a.cmd == "studios":
            show(api(base, token, "/studios"))
        elif a.cmd == "tools":
            show(api(base, token, "/tools"))
        elif a.cmd == "console":
            show(api(base, token, "/console"))
        elif a.cmd == "screenshot":
            show(api(base, token, "/screenshot", "POST", {}))
        elif a.cmd == "luau":
            code = " ".join(a.rest)
            show(api(base, token, "/luau", "POST", {"code": code, "datamodel_type": a.dm}))
        elif a.cmd == "luau-file":
            code = Path(a.rest[0]).read_text(encoding="utf-8")
            show(api(base, token, "/luau", "POST", {"code": code, "datamodel_type": a.dm}))
        elif a.cmd == "play":
            sub = a.rest[0] if a.rest else "state"
            if sub == "start":
                show(api(base, token, "/play/start", "POST", {}))
            elif sub == "stop":
                show(api(base, token, "/play/stop", "POST", {}))
            else:
                show(api(base, token, "/play/state"))
        elif a.cmd == "tool":
            name = a.rest[0]
            args = json.loads(a.rest[1]) if len(a.rest) > 1 else {}
            show(api(base, token, "/tool", "POST", {"name": name, "arguments": args}))
        elif a.cmd == "playtest":
            print(f"[playtest] starting Play Solo for {a.seconds}s...")
            show(api(base, token, "/play/start", "POST", {}))
            time.sleep(a.seconds)
            print("[playtest] console output:")
            show(api(base, token, "/console"))
            print("[playtest] play state:")
            show(api(base, token, "/play/state"))
            print("[playtest] stopping...")
            show(api(base, token, "/play/stop", "POST", {}))
            print("[playtest] done.")
        else:
            print(f"Unknown command: {a.cmd}", file=sys.stderr)
            return 1
    except Exception as exc:  # noqa: BLE001
        print(f"Bridge unreachable at {base} — is bridge.bat running? ({exc})", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
