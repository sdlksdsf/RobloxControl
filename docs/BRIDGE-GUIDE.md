# Bridge Guide — one-click connection to Roblox Studio

The bridge is a **zero-dependency Node.js server** that sits between an AI
agent and Roblox Studio's official MCP server. Double-click
`bridge/bridge.bat` and any agent (Claude Code on your PC, or any tool on
your Tailscale tailnet) can drive Studio: run Luau, start/stop playtests,
read console errors, screenshot the viewport, search the game tree, and
call any Studio MCP tool.

```
 AI agent  ──HTTP (token)──►  bridge.js  ──stdio JSON-RPC──►  StudioMCP.exe  ──►  Roblox Studio
```

## Quick start

1. Open **Roblox Studio** with your place → Assistant → `...` →
   **Manage MCP Servers** → **Enable Studio as MCP server** (green dot).
2. Double-click **`bridge/bridge.bat`**. It checks Node, finds
   `StudioMCP.exe`, prints your token, and opens
   `http://127.0.0.1:48741/`.
3. Keep the black window open. That's it — the bridge now reconnects to
   Studio automatically if the MCP link drops (Studio disconnects every
   5–15 minutes; this is normal).

## One-time: register the bridge as an MCP server for Claude Code

Run once on your PC (the `.bat` prints your exact URL + token):

```
claude mcp add --transport http roblox-studio http://127.0.0.1:48741/mcp --header "Authorization: Bearer <token>"
```

Or from anywhere on your Tailscale network (replace with your Tailscale IP,
also printed by the `.bat`):

```
claude mcp add --transport http roblox-studio http://100.x.x.x:48741/mcp --header "Authorization: Bearer <token>"
```

Restart Claude Code → Studio tools become available automatically.

## What the bridge exposes

| Endpoint | Method | Does |
|---|---|---|
| `/health` | GET | bridge + MCP status, detected Studio, Tailscale IP, tool list |
| `/` | GET | **Dashboard**: token box, health, studios, tools, console, play buttons, screenshot, Luau runner |
| `/studios` | GET | list attached Studio windows |
| `/tools` | GET | list Studio MCP tools |
| `/luau` | POST | `{code, datamodel_type: "Edit"\|"Client"\|"Server", studio_id?, timeoutMs?}` → run Luau |
| `/play/start`, `/play/stop` | POST | start/stop **Play Solo** |
| `/play/state` | GET | character position, health, respawn, errors |
| `/console` | GET | Studio / playtest output |
| `/screenshot` | POST | viewport screenshot |
| `/tree`, `/inspect` | POST | search game tree / inspect one instance |
| `/tool` | POST | `{name, arguments}` → any Studio MCP tool (`script_multi_edit`, `save_place`, `character_navigation`, …) |
| `/mcp` | POST | **MCP JSON-RPC proxy** — register with `claude mcp add --transport http` |

**Auth:** every route except `/health` needs
`Authorization: Bearer <token>` (or `X-Bridge-Token: <token>` or
`?token=`). The token lives in `bridge/token.txt` (chmod 600) — keep it
secret, don't commit it.

## Playtesting on your own (the "AI plays the game" loop)

Commands below use `bridge/bridge-client.mjs` (Node) or
`bridge/bridge-client.py` (Python). Both default to
`http://127.0.0.1:48741` + `bridge/token.txt`.

```bash
# 1. Start Play Solo
node bridge-client.mjs play start

# 2. Let the game run for a bit, then check it
node bridge-client.mjs playtest --seconds 8
#    → starts Play Solo, waits 8s, prints console errors + play state,
#      then stops Play Solo automatically

node bridge-client.mjs console          # errors / prints
node bridge-client.mjs play state       # player pos, hp, respawn, errors
node bridge-client.mjs screenshot       # base64 viewport PNG (base64:"..." result)

# 3. Inspect the world with Luau
node bridge-client.mjs luau "return #workspace:GetDescendants()" --dm Edit
node bridge-client.mjs luau-file luau/probe.luau --dm Edit
node bridge-client.mjs luau-file luau/playtest_probe.luau --dm Server   # during a playtest

# 4. Fix what you found, save the place
node bridge-client.mjs tool script_multi_edit '{"script_path":"...","edits":[...]}'
node bridge-client.mjs tool save_place '{}'
node bridge-client.mjs play stop
```

Python equivalent: `python bridge/bridge-client.py playtest --seconds 8`.

Typical autonomous loop for an agent:

1. `play start` → wait → `console` + `play state`
2. If errors → `luau`/`tool script_multi_edit` to fix
3. `screenshot` to eyeball the map/UI
4. `save_place` → repeat until clean

## Configuration

`bridge/config.json` (optional; env/CLI override it):

```json
{ "port": 48741, "host": "0.0.0.0", "token": "", "studioMcpExe": "" }
```

- `BRIDGE_PORT`, `BRIDGE_TOKEN`, `STUDIO_MCP_EXE` env vars work too.
- `--port`, `--token`, `--studio-mcp` CLI flags work too.
- First run auto-generates a token into `token.txt`.
- Logs: `bridge/bridge.log`.

## Files

| File | Purpose |
|---|---|
| `bridge.bat` | one-click Windows launcher (checks Node, firewall hint, opens dashboard) |
| `bridge.js` | the bridge server (Node 18+, no npm install) |
| `bridge-client.mjs` / `bridge-client.py` | CLI for humans and agent scripts |
| `luau/probe.luau` | one-line health probe |
| `luau/dump_tree.luau` | depth-limited game tree dump |
| `luau/playtest_probe.luau` | players/positions/errors **during** a playtest |
| `mock-studio-mcp.js` | test double used to verify the bridge without Studio |

## Requirements recap

- Windows PC with **Roblox Studio** + **Node.js** (you have both) ✅
- Studio built-in MCP enabled (Step 2 in START-HERE)
- Tailscale optional but already set up — bridge binds `0.0.0.0`, so
  `http://<tailscale-ip>:48741` works from any tailnet device
- Never run two MCP connections to Studio at once (deadlock risk)
