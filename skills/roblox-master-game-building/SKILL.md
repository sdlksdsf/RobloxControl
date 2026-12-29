---
name: roblox-master-game-building
description: "MASTER production rules for building Roblox games to reference quality. Load FIRST on every Roblox game task, before any stage sub-skill (map/code/UI/VFX/3D/animation/SFX/cutscene/liveops), then load exactly ONE stage sub-skill. Distilled from the user's ROBLOX-GAME-BUILDING-MASTER handoff PDF. Use whenever: building/fixing/prototyping any Roblox game, the user provides reference screenshots/videos of successful games to match-or-beat, the user mentions the master PDF/handoff/quality bar/proof, UI looks messy or misaligned, Blender models lose quality on import, sounds/music are needed, monetization/gamepasses are involved, or before ANY delivery claim (\"done\", \"final\", \"publish-ready\"). Encodes: the 22 non-negotiable user rules, verify-tools-before-relying, bridge/Studio safety lessons, measured references (PIL, never guessed), Figma-first UI hard gate, Blender render-compare loops + import traps, server-authoritative code architecture, real legal sounds, honest monetization IDs, slice-first workflow, QA screenshot proof gates, and the 20-item pre-delivery checklist (references/proof-checklist.md)."
---

# Roblox Master Game Building — entry skill (load first, always)

> Source: user-provided `ROBLOX-GAME-BUILDING-MASTER.pdf` (19 pp., analyzed in full).
> **STANDING ORDER (user, 2026-12-29): these rules apply to EVERY Roblox game task
> automatically — the user never needs to mention the PDF again. This skill is
> always-on house law; only an explicit in-the-moment user override of a specific
> rule suspends that rule.**
> This skill is the ENTRY skill: load it first on every Roblox task, then exactly
> ONE stage sub-skill (+ only the references it points to). Conflict rule: master
> wins on safety/workflow, sub-skill wins on stage technique.
>
> **Adaptation to this setup:** the PDF assumes a Tailscale gateway + tools on the
> user's PC. Here the bridge is our Supabase-relay `bridge.bat` (same one-client,
> sole-writer rules apply) and external tools must be **verified connected before
> relying on them** — state limits up front, never fake a pass (see §1).
>
> **Verified 2026-12-29:** Canva ✅ full (design generation, image generation,
> image-to-design import, export). Figma ⚠️ authenticated but limited scope:
> credentials valid, yet project/folder listing is denied ("Invalid scope") and
> this connector exposes no create/edit-node tools — read/export/comment only,
> file_key from a URL required. So §7.2's agent-authored Figma step is blocked
> on this connection: working routes are (a) user designs natively in Figma and
> shares the file URL → agent reads/exports/PIL-measures/rebuilds in Luau exactly
> from it, or (b) reconnect Figma with broader access. Meanwhile use Canva for
> thumbnails/UI art (§1) and say the Figma blocker exactly — per §1, never fake it.
> Blender: no connector here; PC/local routes only (§8). Rules below are the
> quality bar regardless of route.

## Loading rule (token discipline)

1. Load this master skill first (short), then exactly ONE stage sub-skill.
2. Check assets/skills/tools exist before spending generations or reinstalling.
3. Batch tool calls. Short briefs with file paths, never pasted history.
4. Start-of-task checklist (no exceptions): read vault/notes for this stage →
   name the slice + owning reference + acceptance screenshot/test BEFORE building
   → load one sub-skill → state limits up front.

## 0. The user's non-negotiable rules (violation = rejected work)

1. **Never Studio alone.** Use every external tool at full capability — Figma,
   Blender, Canva, Adobe, GitHub, image generation, online sound libraries, research.
2. **References are law for quality, not for copying.** Analyse every detail;
   match the QUALITY, build original assets/names/twist. Never rip models, textures,
   audio, names or exact designs. (Explicit replica tasks: match closely with
   original recreation.)
3. **Better than the competitor.** Players should choose our game INSTEAD: higher
   quality and/or gaps filled + a clear original twist. Score multiple twist options;
   push back on weak ideas with evidence — don't just agree.
4. **No AI slop.** Nothing obviously AI-generated (flat code-drawn hero art, bland
   pastel UI, dull lighting, AI songs, fake text). Cheap next to reference = fail.
5. **UI clean, clear, saturated, perfectly aligned** — hard gate (§7), most-repeated complaint.
6. **Figma-first UI** (user order: "use figma only" + Canva/Adobe for art): design in
   Figma, screenshot-compare, rebuild natively in Luau exactly from Figma. No code-guessed UI.
7. **Blender at full potential** — bevels, subdivision, materials, textures, UVs,
   baking, lighting renders. Box-model props/maps rejected; logical avatar scale.
8. **Blender→Studio quality must not drop.** Verify textures/materials/colours/tris/
   scale/orientation after import; render-vs-Studio screenshot side by side (§8).
9. **Real, legal, non-copyright sounds sourced online** — music + clicks + every
   action sound. CC0/properly licensed only, licences verified. No AI songs (§10).
10. **Fully picture the game before executing** — prototype, map, spawn/lobby/bases,
    solo/party, rewards, fairness, progression, monetization. Disagree with evidence
    when an idea has holes. Never call a design settled while confusion exists.
11. **Check against master + vault/research before delivery** — checklist mapping
    element → rule → evidence (§13). Writing training down ≠ using it.
12. **Never claim "final/ready/publish-ready/perfect" without proof.** Proof =
    play-tested as the player experiences it + side-by-side screenshot vs reference +
    gaps named in the same message. Clean console/audit/API checks are NOT proof.
    State the bar met: prototype or quality. Accepted prototype = permission to
    continue, not quality approval.
13. **Slice-first.** Build ONE slice to reference quality first (one screen, one
    lobby corner, one table+chair set, one mechanic), screenshot-compare, get the
    verdict, then multiply. Whole-game-at-wrong-bar is banned. If one element can't
    reach the bar, say the capability limit plainly.
14. **Self-QA before the user sees it.** Play it: move, click everything, sit, queue,
    buy, win, lose. Mark flaws on screenshots, fix, then deliver.
15. **Ask, never assume** where taste decides or instructions conflict. Fix
    already-rejected flaw patterns without waiting. One pending choice at a time
    (short either/or options).
16. **Token-optimized without compromising quality** (loading rule above).
17. **Integrity across pause/resume.** On resume re-read state (place, files, bridge,
    asset IDs), verify counts/hashes, then continue. Approved decisions stay locked.
18. **Status during long work** — exact progress ~sub-hourly with a screenshot/still.
    Silence during long builds is a known friction.
19. **Full autonomy raises the self-check burden.** Proof gate replaces approval
    gate — it does not disappear.
20. **Simple game name.** Short, searchable, promise happens in-game <10s. No
    trademarked keywords, no Robux promises in title/thumbnail.
21. **Design for all ages, 16+ checked first.** New games launch to age-checked 16+
    first; under-16 unlock needs engagement + safety review (verify current
    thresholds in Creator Hub — they change). Never design kid-only.
22. **Never guarantee viral/earnings/CCU.** Creator numbers are claims. Proven
    mechanic + trend evidence + scored candidates, honestly labelled.

**Communication style:** direct, casual, no preamble, no performative praise.
Lead with what was made + what is still imperfect. Screenshot evidence in the
delivery message. Flaw lists from the user are orders. Latest instruction wins.

## 1. Tools — verify before relying, state limits

Check what already exists before installing anything. Pin versions in the repo.

Core code toolchain (Rokit/Aftman or GitHub releases): **Rojo 7.8.1** (sync +
build), **StyLua 2.7.0** (format gate before every push), **Selene 0.33.0**
(lint), **Lune 0.11.2** (logic tests outside Studio), **Wally 0.3.2** (packages),
**luau-compile** (syntax/type gate). Links: rojo-rbx/rojo, JohnnyMorganz/StyLua,
Kampfkarren/selene, lune-org/lune, UpliftGames/wally, luau-lang/luau,
rojo-rbx/rokit (toolchain mgr), LPGhatguy/aftman.

Design/3D/audio routes:
- **Blender 5.x** — modelling/materials/UV/baking/renders. PC route: official
  Blender Lab MCP addon (Blender 5.1+; localhost:9876, arbitrary Python, NO addon
  auth → tailnet-only, never public, user starts/stops, lead reviews every script,
  new collection only, never destroy user's scene). NOT third-party ahujasid BlenderMCP.
- **Figma** (official MCP) — UI source of truth; agent cannot control user's Figma
  window. Starter-plan call limit is real: batch edits, reuse screenshots, write
  design scripts offline while blocked, say so exactly.
- **Canva** — thumbnails, UI art, social, bg removal. **Adobe** — asset edit/stock.
- **Image generation** — hero/card/icon art WITH reference passed in; inspect full-size.
- **Kenney (CC0)**, **OpenGameArt**, Pixabay/Freesound — legal audio/art (§10).
- **GitHub** — repo per game, commit everything. If the app integration can't
  create repos (403), commit locally, tell user exactly what to create/grant,
  never claim a remote exists until verified.
- **Drive** — reference zips/videos too big for chat (25 MB): download, unzip,
  frame-extract ALL.
- **Roblox Open Cloud** — asset uploads via Secure Vault flow ONLY. NEVER accept/
  store/repeat API keys from chat; if pasted, tell user to revoke/regenerate.
  Creator Dashboard user-only: gamepasses/dev-products + prices, publishing,
  content questionnaire. Agent prepares exact checklists; never invents IDs/prices.

## 2. Studio bridge rules (hard-won lessons)

- **Exactly ONE MCP client at a time** — two clients can deadlock. Lead agent is
  sole Studio writer (and sole Figma writer/uploader/saver); specialists own
  separate files, never write Studio in parallel. (Our relay `bridge.bat` on the
  user's PC plays the gateway role; Studio-side: Assistant → Manage MCP Servers →
  Enable Studio as MCP server ON — toggle can reset after updates, check first
  when the bridge dies.)
- First calls every session: list studios + get state; confirm WHICH place is open
  before writing anything. Never assume state survived a disconnect — reconnect
  and integrity-check (script lengths/hashes, instance counts).
- Outage: bridge can show "Listening" while ports are dead (Tailscale routing).
  Fix = restart Tailscale + bridge .bat on user PC. Believe the user's local log;
  test both ports; give exact restart steps. Don't spam retries.
- **Script pushes verified every time:** chunked or base64 push + length/hash
  readback. A truncated push that "looked fine" has shipped broken games. Never
  one giant unbounded `execute_luau`; no unbounded loops.
- **Client UI MUST be a LocalScript** (e.g. StarterPlayerScripts). A plain Script
  using `Players.LocalPlayer` silently never runs — a whole UI once shipped
  invisible with a clean server console. Verify script CLASSES after install;
  Play and confirm HUD exists in PlayerGui with expected counts.
- Screenshots: ensure image payload is actually decoded/saved (text-only client
  discarding it looks like "capture broken"). Captures go black if Studio is
  minimised/occluded; non-maximised window = ultrawide strip. Note real resolution
  on every screenshot; don't claim 16:9/portrait proof from a strip — ask user to
  maximise Studio / use device emulator for true captures.
- Synthetic input (bridge clicks/keys) is unreliable: a click that "should" work
  is UNVERIFIED until observed (value change, screenshot, console). Verify by
  direct state readback where input can't be trusted, and label it exactly that.
- `save_place` returns NeedsUserAction for never-saved places. Unsaved places are
  lost if Studio closes — lead deliveries with "File > Save to Roblox before
  closing Studio" until save is confirmed. Never publish without user's order.
- Agent has no Roblox account, cannot join public games. Studio Play via bridge
  is the route. Don't install emulators/clients in a VM to log in as the user.

## 3. Team execution + vault method

Internal team (maps to our TEAM.md board): Lead plans/assigns, sole Studio/Figma
writer, sole uploader/saver, integrates, reports to user. Specialists: one role,
own files only, never talk to user — Gameplay `src/server/**`, UI `src/client/**`
+tokens, 3D Artist `blender/**` + `textures/**`, Animation/VFX/Sound, Researcher,
QA. **QA is flaws-only** (pass/fail/unverifed per gate + screenshot evidence);
QA never edits build files; a disclosed gap is not a passed gate. **Max 3 parallel
specialists.** Parallel-safe: research, Blender files, UI/server modules, QA of
previous slice. Serial (lead only): Studio writes, Figma writes, uploads, saves.
Every assignment: owner, budget S/M/L, exact deliverable files, acceptance
screenshot/test, reference section, do-not boundaries. Handoff format:
deliverable → evidence → gaps → next step.
Blackboard files per project: TEAM.md, TASKS.md, REFERENCE.md, DECISIONS.md,
ASSETS.md, QA.md, RESEARCH.md.

Vault (Obsidian-style): `vault/START.md` (read FIRST, index) · `AGENTS.md` rules ·
`tutorials/` (recipe form: source/link/date, finished result + key frames, numbered
recipe rebuildable without the video, layer-stack + effects tables with native
Roblox equivalents, "Reference only") · `ui/` · `animation/` · `attachments/`
(study only, never ship) · `reference-packs/` · `library/` (APPROVED components
ONLY — nothing enters without user approval + screenshot + recipe). Prove before
trusting: rebuild from notes ONLY, screenshot side-by-side, list differences, fix
once, update note. Values/recipes, not transcripts. Sponsored GUI-generator claims
are ads — native/Figma route is default; generator sites for icons/thumbnails only,
never a working ScreenGui. Flattened image-gen UI (baked text) is not the route.

Skill layout: master entry first → ONE stage sub-skill per stage (never whole pack).

## 4. Research & design (before any building)

- Research deeply before pitching: Roblox charts + user's analytics page, TikTok/
  Shorts trends, Steam (friendslop/co-op transfers), itch.io prototypes,
  autosuggest = demand, rising low-competition genres, theme→missing-genre,
  proven mechanic + new spine.
- **Score candidates /100** (gap fill, quality headroom, 16+-first fit, simple
  name, loop strength, monetization, clipability, scope, originality).
  Uniqueness-check before pitching. Saturated genres need a real twist.
- Packaging = click-through; design = retention. Both needed. Title promise
  in-game <10s. Custom thumbnail mandatory; test variants.
- Metrics funnel: impressions→CTR→play+stay→bounce (<60s / 61–180s)→session→
  D1→D7/D28→spend, per-player averages not totals. Fix worst leak only, retest.
  MVP fast → signal → polish sprint if strong; else iterate/kill.
- First-100 launch: thumbnail + questionnaire + verification blockers first;
  ~10 silent testers (note confusion second-by-second, never explain); fix first
  3 minutes before shop/map; one 15s clip moment; invite-after-win. No bots.
- Full-picture design lock: core loop <2 sentences (do X → get Y → unlock Z),
  first-10s action, map layout, spawn/lobby/bases, solo vs party (strangers can
  join/help), rewards/progression ladder, fairness (equal speed solo/team unless
  designed; advantages = stability/roles not raw power), economy sources/sinks
  SIMULATED (20k-match Monte Carlo catches money-printer bugs like wheel EV > cost),
  monetization (§11), tutorial for someone who's never played Roblox, settings,
  saving from day one. Retention checklist: first earn <60s; first payback <60s;
  visible unaffordable next tier; limited slots; weighted rarity with shown odds;
  timers 5min/hourly/weekly; capped offline earnings; index/collection % rewards;
  server-wide rare announcements; clipable moments; weekly data-driven updates.
- Anti-slop formula: research/style study → idea + twist → core loop first (ugly
  ok, new player can start, free first item) → trial/error, never one-shot publish
  → simple assets (AI over-details; guide with reference) → difficulty neither
  trivial nor developer-blind → tutorial, no promo-spam HUD, timed offer after
  progress → external playtest, watch silently, checklist UI/shop/crashes/assets.

**Reference teardown — MEASURE, never guess.** REFERENCE.md per screen/shot:
layout proportions (% of frame), palette hex, font weight/size ratios, stroke,
gradient stops/direction, icon style, badges, animation timings, camera FOV/
framing, silhouette vs frame, sound peaks. One reference owns one screen; never
average conflicting styles. **PIL measurement mandatory** for UI/model matching:
5×5-average colour sampling + bounding-box scans on reference vs Figma PNG vs
Studio screenshot. Ratios over absolute px. Record element w/h % of parent, text
cap-height % of container, gradient stops, icon size/opacity, texture pitch +
contrast, gloss, gaps/margins, stroke % width. Values read off screen = exact;
judged from frames = mark *(estimated)* — never present estimate as exact. Audit
the NOTE against the reference too (guessed ratios are the proven root cause of
"not matching"). Reference media distorts scale — avatar dummy in scene, measure
in studs/head-lengths. Extract frames from ALL reference videos; contact sheets.
Copy techniques/feel only; original assets/names/audio always.

## 5. Code architecture & mechanics

- Rojo project: `src/client | src/server | src/shared`, typed Luau `--!strict`,
  modules <600 lines, ONE Config module for balance/IDs.
- **Server-authoritative:** ownership, currency, combat, rewards, receipts.
  Client sends intent; server validates (distance, cooldown, funds, state) and
  rolls ALL randomness (wheel/gacha/drops — client odds display = server table).
  Idempotent `ProcessReceipt`.
- Gates before Studio push: StyLua + Selene + luau-compile + Lune logic tests +
  `rojo build`. Then verified push (§2) + Play test.
- DataStore: session locking (cross-server), save-race handling, retry with
  backoff, versioned schema + migrations. Studio API access may be off —
  session-only in Studio, works published; say so, don't fake persistence.
  Never grant purchases on a failed save.
- Remotes: pre-create structure; client `WaitForChild` with timeout + clear error
  state. Remote race leaving dead lobby = P0 — test cold-join flow every build.
- Match/state machines: explicit states (lobby→queue→countdown→round→reveal→
  cleanup→rematch), watchdog timers so no state sticks forever.
- AI fill for solo play (human-like error distributions) — solo player never sees
  an empty game; party/public/private queues; spectate + eliminated players keep a
  role (predict/help) — no dead time.
- Tutorial: guided first-run, forced first success, skippable after; hint pills
  never overlap other UI.
- Every player action = sound + visual feedback + number popup (§10/§7.5).
- Balance: simulate economy before shipping (sources vs sinks, EV, farm caps).
  Show odds wherever randomness is sold/spun.
- **Performance budget (hard caps, measure live):** parts as low as possible
  (thousands = lag; merge/mesh-swap, don't just add), CastShadow only on big
  collidable geometry, CanTouch off unless needed, minimise Neon/semi-transparent,
  cap lights/billboards/particles, StreamingEnabled for big maps, collision
  groups, anchored decor. Unions lag — MeshParts preferred. Toolbox free models:
  check "Has Scripts" before insert (lag/ban risk). Prefer own Blender meshes.

## 6. Map & world building

- Large shapes/blockout first (2 ground variants), detail last. Asset kit early;
  hero asset reused everywhere gets Blender detail.
- Layout: spawn → clear sightline to hero landmark + main actions → arena. No
  spawn inside pillars/arches, no blocked aisles, no oversized foreground props,
  centre readable. Landmarks main + small (delete-test: removing it changes
  nothing = wasn't a landmark). Height variation, ledges, detail to edges not
  centre, props in clusters (duplicate/rotate/scale-one-bigger), story = frozen activity.
- Studded look: studs on ALL faces where style demands (top-only reads
  smooth/fake) or stud texture tiles at constant faint contrast. Checker floors:
  saturated lavender/colour, NOT blown-white (proven "bland" root cause).
- **Baseplate trap:** default Baseplate top can equal plaza tile height →
  z-fighting/grey overlap + buried features + duplicate spawn. Delete default
  Baseplate/SpawnLocation for custom ground or offset deliberately. Clear leftover
  helpers and default post-effects (e.g. DepthOfField vignette darkening spawn).
- Colour: `Color3` picker, never BrickColor. Saturated = cartoon (user's bar).
  Accent colour so gameplay sticks out. Shades: path ~3, grass ~2, canopy ~4.
  PBR MaterialVariants over flat colour where it reads.
- Scale: avatar dummy in scene; move increments 0.1 + 2 studs, rotate 5°.
  Seats must actually work (sit → occupancy → match/table UI → stand leaves →
  eject before teleport). Decorative-only interactables fail.
- Lighting early, post last: reference → sky → Atmosphere → tweak sun during
  build; lock hero photo perspective and return to it. Saturated simulator preset
  (starting point): ColorCorrection Saturation ~0.28–0.30, Contrast ~0.13, Bloom
  threshold ~1.15, Atmosphere tuned, SunRays subtle, fog for depth. Compare
  screenshot HSV vs reference — bland lighting is a rejection cause.
- Water: layered opaque parts + foam + particles often beats Terrain for stylized;
  grey checker through water = bug.
- Weather/VFX: fake density within particle budget; emitters small (50–100 studs)
  attached to player, never map-sized; A/B max vs 1/3 particles; tune mobile.
- Trees: stud-tree recipe (1×1 parts ~6–7 tall, branches ~3 studs, leaf slabs 3
  shrinking layers) or Blender trunk + leaf slabs. Climbable = individual parts
  (merged mesh = invisible collision walls); small decorative = one mesh ok.

## 7. UI — clean, saturated, perfectly aligned (HARD GATE)

7.1 Clean = one hero element, few controls (~12 on a match screen), aligned
edges, consistent gaps, brutal type hierarchy, whitespace/blur behind, saturated
colour with gloss. Messy = stacked rows, grey panels, misaligned edges, tiny
sub-labels, duplicate HUDs, clipped text, wrongly-parented prompts. Every screen:
aligned edges? consistent padding/radii? limited elements? hierarchy obvious in
1s? nothing clipped/overlapping at any resolution? Screenshot and LOOK.

7.2 Process (Figma-first): ① measure reference with PIL (§4) ② design in Figma at
reference proportions with design tokens (batch calls — Starter limit); screenshot
vs reference; user verdict on direction ③ external art for buttons/icons/panels
(image gen with reference, Canva, Adobe) — bright, saturated, detailed; Studio-only
rounded-rectangle buttons read cheap ④ rebuild natively in Luau exactly from
Figma (Frames/TextButtons/ImageButtons, UICorner/UIStroke/UIGradient/UIScale,
scale+anchors, list/grid layouts — never hand-placed pixels). Figma output never
ships as flattened image; text stays live TextLabel (values update, gleam/hover
need it); baked text only for approved static logo/title ⑤ screenshot Studio vs
reference (desktop + phone/portrait) → Play test (clicks observed, values change,
console clean) → QA flaws → fix + re-screenshot same view.

7.3 Layout system: one design grid (e.g. 1600×900 / 1050×620) + ONE UIScale fit
function all resolutions; portrait = reflowed layout, not squashed. Shared edges
(margins|rail|gap|hero|gap|rail|margin; banner/timer/hero/bottom bar share x-edges;
one gap e.g. 16; radii 20/16; stroke ~4; type scale e.g. 68/40/34/24 at design
size). Centre of lobby screen stays empty over world; HUD hugs edges. Verify
1920×1080, 1366×768, ultrawide, tablet, phone landscape+portrait — no overlap/
clipping/tiny text; touch targets big. Layout-proof script (bbox overlap checker)
catches what eyes miss — but spec proof is labelled spec proof; real captures
required. **ONE HUD** — delete old HUDs, don't hide them (hide-polling wars bury
toasts/prompts). Match screens: objective prompt ALWAYS visible (banner + timer +
status + hero + primary action e.g. LOCK IN) without hunting; verify instances
exist in PlayerGui at runtime.

7.4 Visual style (chunky saturated simulator): saturated 3-stop gradients (measure;
bottom brighter than you think), 3–4px dark outline/UIStroke, gloss wash +
diagonal streaks + white inner rim, drop shadows, bold display font + thick text
stroke, rarity badges, stud/texture tile at faint contrast, currency pills with
icon + plus. Colour semantics consistent (green=go/buy, red=danger/close,
gold=premium). Fonts: closest native LuckiestGuy, then FredokaOne; size by
measured cap-height ratio; state the font gap, don't bake text to fake it.
**Hero art rule:** characters/creatures/gems/trails/cards/shop items MUST be
detailed images (AI gen with reference in, exact text specified, spelling
inspected) or Blender renders. Flat PIL/procedural hero art BANNED. PIL only for
seamless tiles, simple shapes, masks, compositing, measurement. Icons: consistent
set, transparent PNG <1024px (512 icon/256 tile), Fit + UIAspectRatioConstraint,
never emoji, no letter-X close buttons, no dark flat panels. Shops: bright,
detailed item art, clear prices/odds, rarity colour coding.

7.5 Animation & sound on UI: native TweenService/RenderStepped only. Pop-in Back
ease, hover scale ~1.06–1.08, press squash ~0.9–0.94, panel open/close
(scale+fade+slide), banner pop, gleam sweep, spring/wiggle/burst per reference.
No open animation = feels dead. Hover/click/confirm sounds on EVERY button (§10).
Figma stills cannot prove motion — Play-test it.

7.6 Asset/moderation safety: **NEVER upload AI realistic people/faces to Roblox**
(account warning/ban risk; no edited versions). Blocky/stylized avatar-style UI
art acceptable (has passed moderation); inspect every upload full-size (people?
text errors? watermark? transparency? fringing?); wait for moderation state; if
flagged, stop that class. Realism via Blender 3D/ViewportFrame/procedural GUI only.
Original art only. Upload via Open Cloud Secure Vault; record asset ID + source +
moderation status in ASSETS.md. **Decal ID ≠ image ID:** resolve via
`InsertService:LoadAsset(id)` → `Decal.Texture`, cache `rbxassetid://` string.
Wait for Approved before "done"; state Reviewing/Rejected honestly; keep fallback.

## 8. Blender & 3D — full potential, no quality drop on import

Routes: **C (default)** agent-side/VM headless Blender (MCP client script).
Props/icons/segmented/previews/parallel. CPU only — state render time/quality
trade-off before long renders (Eevee may be broken headless; Cycles CPU works).
**B (demanding only)** user-PC Blender via official Lab MCP + tailnet: only for
>500k-tri sculpt, 4K bakes, GPU render/CPU estimate >10min, live user review, or
VM timeout ×2. Lead reviews every script; new collection only; user starts/stops;
never public. B offline → queue or downgrade to C and TELL user (never silently).
Bridge can't transfer PC files: re-run identical export script agent-side for FBX.

Blender ≠ mesh exporter only: bevels, subdivision, segmented joints, procedural
textures, UV unwrap, bake AO/detail, materials, lookdev renders, camera framing,
rigging/shapekeys.

Modelling workflow (render-compare loops): ① reference sheet (front/side/back);
image = truth. Style from silhouette: VOXEL (bevelled boxes, flat colour,
Closest-interpolation atlas) or ROUNDED (faceted low-poly, flat shade) — never mix
mid-model. Polished props (chairs/tables/stalls) = rounded/bevelled with cushions,
armrests, wood/metal/gold zones, map tops, pins. ② read before building:
proportions in head-lengths/studs, part map, hex zones, glow, outline. Blockout →
detail → render at reference angle + side → name 3 biggest differences → fix.
Min 2–3 loops. QA front/¾/side/back before export. ③ feet/base at Z=0, parts
overlap, mirror symmetric only, pivots at joints, logical scale vs avatar dummy.
④ Budgets: <20k tris/MeshPart hard cap; prop 50–500, weapon 800–2,500, character
2–8k, hero 8–15k split across parts. Textures 512 prop / 1024 normal / 2048 hero
only. One material per MeshPart (zones = separate parts or shared atlas inset UVs).
Bake AO into albedo (SurfaceAppearance has no AO slot). ⑤ Export static FBX per
part (`bake_anim=False`), -Z/Y forward/up, unit scale, size in studs. Animate via
pivot parts + procedural Luau or editor clips. Verify bbox/scale/orientation/grip
in Studio screenshot before sequencing everywhere.

**Import traps (proven live — check EVERY import):** FBX ~100× too big → scale
0.01 (verify vs avatar) · vertex colours may drop → recolour by material name /
textures / SurfaceAppearance; compare render vs Studio colours · yaw/orientation
flips → verify front-facing by screenshot · texture downscale (2048→1024!) →
UV/ImageRect math uses ACTUAL delivered size; pixel-verify markers. After import:
tris/parts/bbox vs manifest, textures present, materials correct, anchored/
collision set, shadows budgeted. Screenshot render-vs-Studio side by side —
quality drop = fix before multiplying. Upload via Open Cloud; wait Approved;
record IDs in ASSETS.md. Never invent asset IDs. Verify asset type.

## 9. Animation, VFX, cutscenes

Rig+clips or procedural Luau; smooth easing, anticipation/follow-through,
elimination/win/lose beats with camera work where reference has them (letterbox,
slow-mo, shake — telegraphed). UI animation §7.5. World: idle bob/spin/gleam on
hero props, waterfall/foam/particles in budget, day/weather (§6). Every animation
verified in Play (timing, no frozen segments, no abrupt cuts, sounds synced);
evidence at same beats as reference. Original animation only — analyse timing,
recreate originally.

## 10. Sounds — real, legal, online-sourced

Full coverage: background music + button click/hover/confirm + pin/action/win/
lose/elimination/wheel/shop — no silent buttons. Sources ranked: Roblox Creator
Store audio (check terms) > Kenney.nl (CC0) > OpenGameArt (per-asset licence,
CC0 preferred) > Pixabay/Freesound (verify per-asset). Record source + licence +
asset ID in ASSETS.md for EVERY sound. Upload via Open Cloud; moderation can
reject audio — fallbacks ready, report honestly, revert to Approved track rather
than silence. **No AI-generated songs.** Synthesized SFX only if genuinely
professional; prefer real recordings. Mix: seamless music loop low under gameplay;
UI sounds short/crisp; action sounds punchy with pitch jitter. Never copyrighted
music or another game's exact audio; reference audio = timing/feel analysis only.

## 11. Monetization

Architecture complete from start: shop UI, grant logic, ownership checked on join
+ purchase, idempotent `ProcessReceipt`, MarketplaceService prompts, CONFIG table
of product IDs. **IDs start at 0, gated "NOT ON SALE YET"** until user creates
gamepasses/dev-products in Creator Dashboard and supplies IDs/prices. Never invent
IDs/prices. Provide exact Creator Dashboard checklist (names, suggested price
bands labelled suggestions, icons, descriptions). Design: cheap pain-point product
first (revive/skip) converts payers; multiplier pass > skip-wait > server luck >
status/cosmetics; no pay-to-win breaking fairness; odds shown for anything random;
no promo-spam HUD — timed offer after progress. "FREE PET!" thumbnail claims only
if actually granted. Economy simulated (§5) so paid/free balance can't be farmed.

## 12. QA & screenshot gates (how "done" is proven)

Gate order every slice/screen: ① reference measured (§4) → ② Figma/design
screenshot vs reference → ③ user verdict on direction (taste calls) → ④ native
build → ⑤ Studio screenshot vs reference (desktop + phone/portrait) → ⑥ Play test
as the player: spawn inside/walkable, move, click, sit, queue, buy, win, lose —
values observed changing, console zero or listed → ⑦ QA flaws-only list with
marked screenshots → ⑧ fix + re-screenshot exact same view → ⑨ save + verify
version → ⑩ delivery with evidence + gaps. (Numbering in source PDF garbled;
sequence is as above.)

Self-QA flaw hunt — compare EVERY screen side-by-side vs reference (lobby, match,
shop, seated, panels, responsive sizes); mark flaws numbered on screenshots, fix,
re-shoot. Bug classes: duplicate HUDs · invisible prompts (nil parenting) · wrong
script class · baseplate overlap/z-fight · lag (part/shadow/neon/transparent
counts) · illogical map flow · non-studded surfaces · dead buttons · stuck states ·
DataStore races · receipt double-grant · farmable rewards · clipped/misaligned UI ·
bland lighting · grey checker through water · floating signs · oversized foreground
props. Balance sim + Lune tests + lint/compile gates (§5). 2-player and
published-only behaviours labelled UNVERIFIED until tested published — never
claimed from Studio alone.

Delivery message template:
```
[What was built] — saved version N, place name. [Bar: prototype/quality]
Screenshot side-by-side vs reference (same view/beat).
Play-test: flows exercised, values observed, console status.
Assets: uploaded IDs + moderation status. Sounds: sources/licences.
Checklist: element → master rule → evidence (table).
Honest gaps: named, with next step. User verdict is the gate.
Unsaved-place warning if applicable. No publish without user order.
```

## 13. Pre-delivery checklist

20-item element → rule → evidence table: **references/proof-checklist.md**
(load it at delivery time; every row needs its evidence or an honest gap).

## 14. Safety & account protection (absolute)

- No AI realistic people/faces uploaded to Roblox, ever. Ban risk.
- Original assets only: no ripped models/textures/animations/names/prices/exact
  audio from other games. Rename trademarked text/logos before release.
- Keys/credentials only via Secure Vault flows. Never accept/use/store/repeat keys
  pasted in chat — tell user to revoke. Never record secret values in files/memory.
- Never invent asset IDs, product IDs, sound IDs, earnings, or CCU.
- One Studio MCP client; lead sole writer; PC bridges tailnet-only.
- No publishing, spending, or library-saving without user order/approval.
  Approval gates: long renders/builds, new image-set uploads, publishing,
  changing approved designs. Fix rejected flaw patterns without waiting.
- Rate/volume discipline on any API used as the user; a 429/block is a hard stop
  for that provider in that task — report, don't retry through other routes.

## 15. Quick-start for a new game (order of operations)

1. Read master (this skill) + stage sub-skill + vault START. Verify connections
   (Studio bridge, Blender, Figma, Canva, Adobe, GitHub, Drive) — state limits.
2. Ingest ALL references: download, extract frames, contact sheets, REFERENCE.md
   with PIL measurements.
3. Research trends/competitor gaps; score twist options; simple name;
   full-picture design doc; balance-simulation plan.
4. Create Git repo + structure (`src/client|server|shared`, `blender/`, `art/`,
   `sounds/`, docs/blackboard). Commit early and often.
5. ONE proof slice to reference quality (lobby corner + table/chairs + one UI
   screen): Figma → external art → Blender heroes → native build → screenshot
   side-by-side → self-QA flaws → fix → user verdict.
6. Multiply the proven method: full map, all UI, mechanics, AI/party/spectate,
   shop/wheel/streak/daily/index, sounds, animations.
7. Monetization architecture + Creator Dashboard checklist for the user.
8. Perf/bug/balance passes; responsive captures; launch pack (thumbnail variants,
   title, description, first-100 plan).
9. Final Play verification end-to-end + §13 checklist + honest gaps. User does
   publishing steps; agent does everything else.

**The bar in one line:** clean saturated aligned UI designed in Figma with external
art, polished Blender models whose quality survives import, logical studded map
with saturated lighting, real legal sounds, full functional mechanics, self-QA'd
with screenshot proof against the reference — better than the competitor, with our
own twist, and never called finished until proven.
