# START HERE — what YOU need to do (5 minutes)

You asked for two things: (1) install the SyphoDev Roblox AI skills, (2) a
one-click bridge `.bat` that connects an AI to your Roblox Studio over
Tailscale so it can build, playtest and check the game by itself.

Both are in this repo now. **You do the steps below on your Windows PC.**
Nothing here needs a server or a paid tool.

---

## One honest thing first

I (the AI in this chat) run in a cloud sandbox. I am **not** on your PC and
I **cannot join your Tailscale tailnet** from here — so double-clicking the
`.bat` does not plug *this chat* straight into your Studio.

What the bridge **does** do, and this is the setup the SyphoDev skills are
built for:

- The bridge runs **on your PC**, next to Studio.
- It exposes Studio's official MCP server over HTTP (localhost + your
  Tailscale IP), with a secret token.
- **Claude Code on your PC** (where the 18 skills live) connects to the
  bridge and drives Studio: build maps/UI/VFX/models, start Play Solo,
  read errors, take screenshots, fix, repeat — by itself.
- In *this* chat, I can still help you design the game, write specs and
  Luau, and tell you exactly which command to run. You paste back the
  output (or a screenshot) and we iterate.

If you ever run an agent *on your tailnet* (Claude Code on your PC is the
normal case), it reaches the bridge at `http://<your-tailscale-ip>:48741`
with the token from `bridge/token.txt`. That is the "connect to my Studio"
you asked for.

---

## Step 1 — Install the skills (one double-click)

1. Download/clone this repo (`RobloxControl`) to your PC.
2. Double-click **`install-skills.bat`**.
   - It copies 18 skills to `%USERPROFILE%\.claude\skills` and 7 agents to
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

1. Double-click **`bridge\bridge.bat`**.
2. A black window opens, prints your **token**, and opens a dashboard at
   `http://127.0.0.1:48741/`.
3. **Keep that window open** while you build. `Ctrl+C` stops it.
4. If the window says `StudioMCP.exe not found`, do Step 2 first (open
   Studio once so it downloads the MCP server), then re-run the `.bat`.

The bridge auto-detects your Tailscale IP and prints the exact Claude Code
command, e.g.:

```
claude mcp add --transport http roblox-studio http://100.x.x.x:48741/mcp --header "Authorization: Bearer <token>"
```

Run that once in a terminal on your PC, restart Claude Code, and Claude
Code can now drive Studio through the bridge.

## Step 4 — Build your game

In Claude Code (with the bridge + Studio running):

```
/create-roblox-game make me a <genre> game
```

or single skills, e.g.:

```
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
and Luau for you, and give you the exact Claude Code / bridge commands to
run. We iterate from the playtest output.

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
