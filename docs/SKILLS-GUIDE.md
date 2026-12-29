# Skills Guide — using the SyphoDev Roblox AI skills

18 skills + 7 agents vendored, plus the `roblox-master-game-building` entry skill (load first), vendored from
[SyphoDev-yt/roblox-ai-skills](https://github.com/SyphoDev-yt/roblox-ai-skills)
(licence: `THIRD_PARTY_LICENSE.txt`). Install with
**`install-skills.bat`** → restart Claude Code → **`/roblox-skills-setup`**.

## How skills work

Each skill is a folder in `skills/` with a `SKILL.md`. Claude Code loads
them automatically when relevant, or you invoke one explicitly:

```
/create-roblox-game make me a horror game in a haunted hospital
use roblox-map to build the ground floor plan
use roblox-ui to make the main menu screen
```

Most skills need a per-user `LOCAL.md` (env vars, tool paths, personal
defaults). The setup skill writes each one from its `LOCAL.template.md —
**never put API keys in chat or files**; they go in environment variables.

## The pipeline (how a game gets made)

`create-roblox-game` is the **front door**. It runs the full stage flow:

```
research/design → code scaffold → map → meshes → UI → animation → VFX → SFX
      → integrate → assemble → playtest → publish
```

| Stage skill | What it does | Key outputs |
|---|---|---|
| `roblox-game-ideas` / `game-feasibility` | brainstorm + sanity-check an idea | ranked concepts, feasibility verdict |
| `roblox-market-research` / `roblox-liveops` / `roblox-game-health` | competitor pricing, update plan, health metrics | market notes, live-ops calendar |
| `roblox-code` | Rojo + Knit project scaffold; `check.py` gates (build/test/types/lint) | project tree, passing gates |
| `roblox-map` | JSON spec → **plan PNG** + prover (reachability, falls, sightlines) → Luau/.rbxmx placement | verified layout, placed geometry |
| `roblox-ui` | JSON spec → **PNG mock** + `.model.json` + Luau builder (`ui_build.py`, `verify_ui.py`) | screens, HUD, verify report |
| `roblox-3d-model` | headless **Blender**, paint-not-project texturing, Open Cloud upload or session EditableMesh | meshes in Studio |
| `roblox-texture-gen` | texture atlases for parts | PNGs |
| `roblox-vfx` | browser sim + **2,000+ textures generated locally** (no Kaggle — terms ban it) | effect scripts + textures |
| `roblox-sfx` | sound design pipeline | audio assets |
| `roblox-animation` / `roblox-cutscene` | rig animation, cinematic sequences | keyframe data, cutscene scripts |
| `roblox-build-orchestrator` | coordinates the multi-agent build | stage status |
| `obsidian-brain` | persistent memory across sessions | notes |
| `roblox-skills-setup` | env checks + writes `LOCAL.md` per skill | configured skills |

**Agents** (`agents/*.md`): `roblox-asset-map`, `-ui`, `-vfx`, `-mesh`,
`-anim`, `-sfx` (one specialist per asset type) + `roblox-market-scout`.

## Requirements by skill group

| Group | Tools |
|---|---|
| all | Claude Code, Python 3.11+ |
| code / assembly | Rojo, Wally, Lune, Selene, StyLua (via Rokit/Aftman) |
| map | Python `numpy`, `scipy`, `pillow` |
| UI | Python (bundled scripts) |
| 3D / animation | **Blender 4.x** (local only — Kaggle is OFF, do not use it) |
| VFX | Python + browser sim (textures generated locally) |
| live Studio ops | Roblox Studio with **built-in MCP** (see BRIDGE-GUIDE) |
| permanent uploads | Roblox Open Cloud API key (`ROBLOX_API_KEY` env var) |

Smoke tests after setup (from `/roblox-skills-setup`):

1. code: `python skills/roblox-code/scripts/check.py` gates pass
2. map: `python skills/roblox-map/scripts/prove.py minimal` → expect WARN P11 only
3. UI: build the `coin_hud` example
4. Studio: `python scripts/studio_mcp.py list` (or the bridge `/health`)
5. `blender --version` if you do 3D

## Studio MCP — use the built-in one

From `skills/create-roblox-game/references/mcp.md`:

- Use **Studio's built-in MCP** (Assistant → `...` → Manage MCP Servers →
  Enable Studio as MCP server), **not** third-party servers.
- Tools: `execute_luau`, `get_studio_state`, `start_stop_play`,
  `get_console_output`, `screen_capture`, `search_game_tree`,
  `inspect_instance`, `script_read/multi_edit/script_search/script_grep`,
  `generate_mesh/material/procedural_model`, `character_navigation`,
  `user_keyboard_input`, `user_mouse_input`, `list_roblox_studios`,
  `save_place`.
- Known issues: toggle resets after Studio updates; disconnects every
  5–15 min (the bridge auto-reconnects); **exactly one MCP server at a
  time**; `execute_luau` sees live game state but not module state.
- Direct stdio client for scripts: `python scripts/studio_mcp.py luau
  "return 1" --dm Edit` (or use the bridge — preferred).

## Example session

```
/create-roblox-game make a burger-shop tycoon

# Claude will then, via the bridge:
#  1. write the design + map spec, render the plan PNG, prove reachability
#  2. scaffold with roblox-code, pass check.py gates
#  3. place map geometry, build the shop UI, model the grill prop in Blender
#  4. add VFX/SFX, then: play start → read console → fix → screenshot → save
```

Stuck? `docs/TROUBLESHOOTING.md`.
