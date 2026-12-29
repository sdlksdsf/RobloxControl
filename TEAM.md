# Project Team — CEO + Specialist Sub-Agents

One CEO (this chat), specialist sub-agents under them, one game.
The user is the client/boss: the CEO reports progress and decisions to
the user; sub-agents report to the CEO through the task board.

> How sub-agents work here: each sub-agent is a specialist role with its
> own skill set (from the SyphoDev skill pack in `skills/` + `agents/`)
> and its own queue on the shared task board. The CEO coordinates them
> through the single Studio relay connection, so work is serialized —
> one writer in Studio at a time, always.

## Org chart

| Role | Agent ID | Owns | Skills used |
|---|---|---|---|
| **CEO** (this chat) | `ceo` | Vision, scope, task assignment, reviews, QA sign-off, reports to you | all (oversight) |
| Producer / Designer | `designer` | Game concept, GDD, balance, milestones | `game-feasibility`, `roblox-game-ideas`, `roblox-market-research`, `create-roblox-game` |
| Luau Engineer | `luau-eng` | Server/client systems, data, anti-exploit | `roblox-code` |
| World Builder | `world-builder` | Map layout, terrain, props placement | `roblox-map`, agent `roblox-asset-map` |
| UI/UX Builder | `ui-builder` | Menus, HUD, shop/inventory screens | `roblox-ui`, agent `roblox-asset-ui` |
| FX / Asset Artist | `fx-artist` | VFX, 3D props, animation, SFX, textures | `roblox-vfx`, `roblox-3d-model`, `roblox-animation`, `roblox-sfx`, `roblox-texture-gen`, agents `roblox-asset-vfx/mesh/sfx/anim` |
| Systems Integrator | `systems` | Assembles full build, cutscenes, feature wiring | `roblox-build-orchestrator`, `roblox-cutscene` |
| QA / Playtester | `qa` | Autonomous playtests, console errors, screenshots, bug reports — **gatekeeper: nothing ships without QA pass** | `roblox-game-health` + bridge ops (play/console/screenshot/tree/inspect) |
| LiveOps | `liveops` | Post-launch events & updates (dormant until launch) | `roblox-liveops` |

Staff functions: `roblox-skills-setup` (tooling setup), `obsidian-brain`
(project memory), `roblox-market-scout` agent (trend research for Designer).

## Skill loading (master rule)

Load `roblox-master-game-building` FIRST on every Roblox task (distilled from
the user's Master PDF handoff), then exactly ONE stage sub-skill. Master wins
on safety/workflow; sub-skill wins on stage technique. No reference measured +
no acceptance screenshot/test named = no build (slice-first rule inside it).

**STANDING ORDER (user, 2026-12-29): the Master PDF rules apply to EVERY Roblox
game task automatically — the user never needs to mention or re-send the PDF.
Treat `roblox-master-game-building` as always-on house law for this project:
loaded first, enforced at delivery (§13 checklist), no exceptions unless the
user explicitly overrides a specific rule in the moment.**

## Communication protocol

Shared channels (in order of authority):
1. **Task board** — Supabase table `public.team_tasks` (same channel
   security as the Studio relay). Every assignment, claim, result and
   blocker goes here.
2. **This repo** — specs, Luau source, deliverables. Git history is the
   record of who changed what.
3. **This chat** — CEO ⇄ user only. Sub-agents never talk to the user
   directly; the CEO summarizes.

Task lifecycle: `open → claimed → in_progress → in_review → done`
(or `blocked` at any point, with the reason in `result`).

Every task has: `from_agent`, `to_agent`, `title`, `body` (spec +
acceptance criteria), and ends with `result` (what was delivered +
evidence: console log, screenshot, tree dump, or file path).

## Ground rules (what NOT to do)

1. Only the CEO assigns tasks. A sub-agent claims a task before
   starting it — never work on an unclaimed or someone else's task.
2. **One writer in Studio at a time.** The CEO serializes all relay
   commands; two simultaneous MCP connections deadlock Studio.
3. Stay in scope. Need something outside your task? Post it back to
   the CEO as a new task request — don't just do it.
4. Builders never mark their own work done. QA verifies independently
   by playtesting; CEO gives final sign-off.
5. *Deliverable or it didn't happen*: every `done` needs evidence
   (file, screenshot, console output).
6. Blocked? Say so immediately with the exact error — never silently
   retry or silently give up.
7. Secrets (keys, tokens, channel values) never go in tasks, chat, or
   committed files. `bridge/config.json` stays gitignored.
8. No game work in Studio until the bridge is live and the CEO has
   confirmed the relay ping round-trip.

## Kickoff sequence (per milestone)

1. CEO posts milestone on the board; Designer writes spec.
2. CEO breaks spec into sub-tasks (Luau / World / UI / FX / Systems).
3. Sub-agents claim, build, post results with evidence.
4. QA playtests autonomously (start → exercise → console → screenshot).
5. Bugs become new tasks back to the owning sub-agent.
6. CEO reviews QA report, signs off, reports milestone to the user.
