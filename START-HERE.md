# START HERE — what YOU need to do (5 minutes)

You asked for two things: (1) install the SyphoDev Roblox AI skills, (2) a
one-click bridge `.bat` that connects an AI to your Roblox Studio so it
can build, playtest and check the game by itself.

Both are in this repo now, and the package is on **your Google Drive**.
**You do the steps below on your Windows PC.** Nothing here needs a
server or a paid tool.

---

## How this chat connects to your Studio (and the honest limit)

You gave me `http://100.82.227.91:8765/mcp`. I tested it from my side —
my sandbox **cannot reach your Tailscale IP** (connection times out; I
checked against a known-good site too, so it's my network, not yours).
No cloud AI can open a direct socket into your tailnet.

So instead of a direct line, I built a **relay through your Supabase
project** — and this achieves what you asked for: ***this* chat** drives
your Roblox Studio, with **no second AI client in the middle**:

```
this chat ──writes command──▶ Supabase (bridge_commands table)
                                   ▲            │
                                   │            ▼ polls every second
                            writes result   bridge.bat on your PC
                                   │            │
                                   └──executes──▶ Roblox Studio
```

- `bridge.bat` (on your PC) polls your Supabase table for commands —
  outbound HTTPS only, no inbound ports, no tailnet needed.
- I insert a command row from this chat, the bridge runs it in Studio
  (Luau, play start/stop, console, screenshots, tree, tools…), and
  writes the result back. I read the result and we keep iterating.
- Your Supabase credentials are pre-configured in `bridge/config.json`
  inside the Drive zip — nothing for you to fill in.

Claude Code on your PC remains an *optional* second way to drive Studio
(the SyphoDev skills live there), but it is no longer required for me to
build and playtest your game from this chat.

---

## Step 0 — Get the files from Google Drive (2 minutes)

1. Open your Google Drive → **My Drive**, folder **"RobloxControl"**.
2. Download **`RobloxStudioBridge.zip`** (the complete package —
   `bridge.bat`, `bridge.js`, config with your Supabase relay, docs).
3. Extract it anywhere (e.g. `Documents\RobloxControl`).
   (`bridge.bat` alone is also on Drive if you just want the launcher,
   but you need the whole zip — the `.bat` starts `bridge.js`.)

---

## Step 1 — Install the skills (one double-click)

1. Download/clone this repo (`RobloxControl`) to your PC.
2. Double-click **`install-skills.bat`**.
   - It copies 19 skills to `%USERPROFILE%\.claude\skills` and 7 agents to
     `%USERPROFILE%\.claude\agents` (with a backup if you had old ones).
3. Restart **Claude Code**.
4. In Claude Code type: **`/roblox-skills-setup`**
   - It checks what you have (Python, Rojo, Blender, Studio MCP…), tells you
     what each missing tool is for, and writes a personal `LOCAL.md` per
     skill. **Never paste API keys into chat or files** — keys go in
     environment variables only (the setup skill shows you how).

> Upstream source: https://github.com/SyphoDev-yt/roblox-ai-skills
> (vendored in this repo under `skills/` + `agents/`, licence in
> `THIRD_PARTY_LICENSE.txt`). You can also install upstream directly with:
> `npx skills add SyphoDev-yt/roblox-ai-skills -g --skill "*" --agent claude-code -y`
> (needs Node.js — you already have it).

## Step 2 — Turn on Studio's MCP (one toggle, check after every Studio update)

1. Open **Roblox Studio** with your place.
2. Click **Assistant** → `...` menu → **Manage MCP Servers**.
3. Turn on **"Enable Studio as MCP server"**. A green indicator means an AI
   client is connected.
4. Keep Studio **open** while you build. Use **exactly one** MCP connection
   at a time (never two — that is a known deadlock).

## Step 3 — Start the bridge (one double-click)

1. Open **Roblox Studio** with your place (MCP enabled — Step 2).
2. Double-click **`bridge\bridge.bat`** (inside the extracted zip).
3. A black window opens, prints your **token**, and opens a dashboard at
   `http://127.0.0.1:48741/`.
4. **Keep that window open** while you build. `Ctrl+C` stops it.
5. The window's last lines show `relay: connected to Supabase` — that
   means the relay is live and this chat can now reach your Studio.
6. If the window says `StudioMCP.exe not found`, do Step 2 first (open
   Studio once so it downloads the MCP server), then re-run the `.bat`.

**Then tell me in this chat: "bridge is running".** I will send a test
command through the relay and show you the reply — that proves this chat
is connected to your Studio.

> Note: whatever you currently run on port **8765** (the URL you sent
> me) is a *different* MCP endpoint I can't reach from here. Close it
> before starting the bridge — Studio allows only **one** MCP connection
> at a time (two at once deadlocks).

The bridge also still exposes a local HTTP API at `http://127.0.0.1:48741`
with the token from `bridge/token.txt` — useful for Claude Code on your
PC if you ever want the second, local way to drive Studio:
`claude mcp add --transport http roblox-studio http://100.x.x.x:48741/mcp --header "Authorization: Bearer <token>"`

## Step 4 — Build your game

Tell me here what to build, e.g.:

```
make me an obby map with a shop UI and a fire-explosion VFX
```

I write the design + Luau, push it through the relay into Studio,
start a playtest, read the console, fix errors and take screenshots —
all from this chat. If you also use Claude Code on your PC, the same
skills work there:

```
/create-roblox-game make me a <genre> game
use roblox-map to make an obby map
use roblox-ui to make a shop screen
use roblox-vfx to make a fire explosion effect
use roblox-3d-model to make a low-poly sword prop
```

Full guide: [`docs/SKILLS-GUIDE.md`](docs/SKILLS-GUIDE.md).
Bridge guide + playtest commands: [`docs/BRIDGE-GUIDE.md`](docs/BRIDGE-GUIDE.md).
Something broken: [`docs/TROUBLESHOOTING.md`](docs/TROUBLESHOOTING.md).

## Step 5 — Tell me what to build next

Tell me in this chat: **genre + what the game should do** (e.g. "a tycoon
where you run a burger shop"). I will write the design, map spec, UI spec
and Luau, push it to your Studio through the relay, playtest it, and we
iterate from the output.

---

## What you already have (no action needed)

- ✅ Tailscale set up — the bridge binds `0.0.0.0`, so your `100.x` IP works.
- ✅ Node.js downloaded — the bridge needs **zero** `npm install` (built-ins only).
- ✅ Python — needed by the map/UI/VFX/model skills (`pip install numpy scipy pillow` for maps/VFX).

## Optional but recommended

- **Rojo + Wally + Lune + Selene + StyLua** (for `roblox-code`): install via
  Rokit/Aftman. The setup skill walks you through it.
- **Blender 4.x** (for `roblox-3d-model` + `roblox-animation`).
- **Roblox Open Cloud API key** (free, for permanent mesh/image uploads):
  set as `ROBLOX_API_KEY` env var — never in a file or chat.
