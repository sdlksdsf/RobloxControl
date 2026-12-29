# RobloxControl

AI-driven Roblox game development kit:

- **SyphoDev Roblox AI skills** (18 SyphoDev skills + 7 agents, plus our `roblox-master-game-building` entry skill) vendored from
  [SyphoDev-yt/roblox-ai-skills](https://github.com/SyphoDev-yt/roblox-ai-skills) —
  maps, UI, VFX, 3D models, code, animation, SFX, cutscenes, market/live-ops.
- **One-click Studio bridge** (`bridge/bridge.bat`) — connects AI agents to
  Roblox Studio over localhost/Tailscale with token auth: run Luau, start
  Play Solo, read console errors, screenshot, search the tree, call any
  Studio MCP tool, full MCP-over-HTTP for Claude Code.

## Quick start

1. **`START-HERE.md`** ← read this first (5-minute setup).
2. Double-click `install-skills.bat` → restart Claude Code → `/roblox-skills-setup`.
3. Enable Studio's built-in MCP (Assistant → `...` → Manage MCP Servers).
4. Double-click `bridge/bridge.bat` → dashboard opens at http://127.0.0.1:48741/.
5. Build: `/create-roblox-game make me a <genre> game`.

## Docs

| Doc | Contents |
|---|---|
| [START-HERE.md](START-HERE.md) | step-by-step what YOU do |
| [docs/SKILLS-GUIDE.md](docs/SKILLS-GUIDE.md) | all 19 skills, pipeline, requirements |
| [docs/BRIDGE-GUIDE.md](docs/BRIDGE-GUIDE.md) | bridge endpoints, autonomous playtest loop, MCP registration |
| [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) | what to do when something breaks |
| [THIRD_PARTY_LICENSE.txt](THIRD_PARTY_LICENSE.txt) | upstream skill/agent licence |

## Layout

```
skills/           18 SyphoDev skills (vendored) + `roblox-master-game-building` (ours, from the user's Master PDF)
agents/           7 SyphoDev agents (vendored)
bridge/           bridge.bat + bridge.js + CLI clients + Luau probes
scripts/          check_setup.py, studio_mcp.py (skill helpers)
install-skills.*  one-click skill installers (bat / ps1 / sh)
```

Requires: Windows + Roblox Studio + Node.js (bridge needs no `npm install`).
Optional: Python 3.11+, Blender 4.x, Rojo toolchain, Tailscale.
