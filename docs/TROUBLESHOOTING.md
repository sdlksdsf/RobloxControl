# Troubleshooting

## bridge.bat won't start

| Symptom | Fix |
|---|---|
| "Node.js not found on PATH" | Install Node.js LTS from nodejs.org, then reopen the `.bat` (PATH needs a new terminal). |
| "StudioMCP.exe not found" | Open Roblox Studio once → Assistant → `...` → Manage MCP Servers → Enable. Re-run the `.bat`. |
| "Port 48741 is already in use" | The bridge is probably already running — open http://127.0.0.1:48741/. Otherwise find the other program: `netstat -ano \| findstr :48741` then `taskkill /PID <pid> /F`. |
| Black window closes instantly | Run it from a terminal to see the error: `cd bridge && node bridge.js`. |
| PowerShell errors in the `.bat` | Harmless — they're only the firewall/dashboard helpers. The bridge still starts. |

## Connected but tools fail

| Symptom | Fix |
|---|---|
| `mcpConnected: false` in `/health` | Studio closed, MCP toggle off, or duplicate MCP servers. Only **one** MCP connection at a time — disable any third-party `robloxstudio-mcp` in Claude (`claude mcp list` → `claude mcp remove <name>`). |
| Works, then drops every 5–15 min | Known Studio behavior. The bridge auto-reconnects — just retry, or use `/mcp` through the bridge which handles it for you. |
| `execute_luau` returns nothing / wrong state | Use `datamodel_type`: `Edit` for building, `Server`/`Client` during a playtest. Module state is not visible — probe with `FindFirstChild` instead of requiring modules. |
| "Studio not found" from skills | Run `python scripts/studio_mcp.py list`. If empty: Studio open? MCP enabled? Only one Studio window? |
| Auth401 from any client | Token mismatch — get the real token from `bridge/token.txt` or the `.bat` output, pass as `--token` or `Authorization: Bearer <token>`. |

## Playtest problems

| Symptom | Fix |
|---|---|
| Play won't start | Studio must have the place **open** (not start screen) and MCP enabled. Try `POST /play/start` from the dashboard. |
| No console output | Stop/start the playtest once; then `GET /console`. Play Solo output only streams while it runs. |
| AI can't see the game | During playtest use `datamodel_type: "Server"` (or `"Client"`); `Edit` shows the editor world, not the running game. |
| Errors scroll by too fast | `GET /console` returns the buffered log; `luau/playtest_probe.luau --dm Server` also dumps the last 10 LogService entries. |

## Skills / setup problems

| Symptom | Fix |
|---|---|
| `/create-roblox-game` not found | Skills not installed or Claude Code not restarted. Re-run `install-skills.bat`, restart Claude Code. |
| Map prove.py crashes | Missing deps: `pip install numpy scipy pillow`. |
| Blender not found | Install Blender 4.x; set `BLENDER_PATH` or add to PATH. **Do not use Kaggle** — the upstream repo permanently disabled it (terms ban). |
| Uploads fail (403/404) | Create a free Open Cloud API key with `place-asset:write` + `universe-asset:write` + `user-asset:write` perms; set `ROBLOX_API_KEY` + `ROBLOX_USER_ID` as **env vars** (never in files/chat). |
| LOCAL.md edits lost | LOCAL.md lives in your Claude skills dir (`%USERPROFILE%\.claude\skills\<skill>\LOCAL.md`) — the installer carries it over on updates. |

## Network / Tailscale

| Symptom | Fix |
|---|---|
| Can't reach `http://100.x.x.x:48741` from another device | Bridge binds `0.0.0.0` by default — check `config.json` `"host"`. Windows Firewall: the `.bat` adds a rule (needs admin once); or allow Node.js in Windows Security → Firewall. |
| Works on localhost only | Same as above — firewall rule for TCP 48741, private profile. |
| Token in URL flagged | Prefer the `Authorization: Bearer` header; `?token=` exists only for quick browser tests. |

## Still stuck

1. `GET http://127.0.0.1:48741/health` — everything about bridge + MCP state.
2. Read `bridge/bridge.log`.
3. Restart order: Studio (MCP on) → `bridge.bat` → Claude Code.
4. Upstream skill issues: https://github.com/SyphoDev-yt/roblox-ai-skills/issues
