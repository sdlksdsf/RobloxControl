# PIN OR SINK! — project context (ingested 2026-12-29)

Source: user's full handoff pasted in chat 2026-12-29 ("PIN OR SINK! — Full
Context Handoff", status **built to v38 in Studio, NOT publish-ready, user has
NOT approved quality**). Companion general rules: Master PDF →
`skills/roblox-master-game-building/` (loaded first on every task, standing
order). This file is the condensed project brief; the original handoff text
lives in chat history. Note: handoff paths like `~/workspace/find-country-twist/`
refer to the user's other machine/VM — **not present in this repo**. Scripts/
docs referenced there (build/reference-checklist/*, vault, evidence) must be
transferred or re-read via Drive before reuse; never push stale generations.

## Identity (live-verified 2026-12-29 via relay)

- Place: **"Guess The (In Development)"**, placeId `128655716836171`,
  universeId `10796814215`, cloud-saved, Edit mode. Rename before release.
- Live console signature: `[PinOrSink] world built: parts=5487 meshDecor=2`,
  `table chairs wired: 6 tables`, `server ready - 12p/8 rounds`,
  `[CleanUI-wired] remotes connected`, flight grid `32|240|16|1024|16|240|32`.
  Only ONE client installed: CleanUI LocalScript (StarterPlayerScripts —
  plain Script + LocalPlayer = invisible UI bug, shipped twice; verify class
  + HUD in Play every time).
- Reference competitor (quality law, NEVER copy): **Find The Country** by
  HolyBid, place `100321734959591`, ~854 CCU, 63–64% like (satisfaction gap
  is our opening). Clone warning: direct clone sits ~44 CCU.
- Reference media (user Drive, 2026-12-29): zip `1hmf8Hbo2u7A2uvLN44qSfz7xGLNjmXVs`
  (34 PNG + 10 MP4), extra video `1_ihGZClPyJb26Z-hdH4oFEDcL7wCWJ4i`,
  11 videos/567s total. Frame-analyse personally before building (§4).

## Twist (scored 91/100; RUN TO IT! 80, CLUE HUNT 74, PAIRS & DECOYS 74)

12 players on islands in a ring around a giant globe; islands physically
**sink by pin error**. SAFE/DOUBLE wager after lock-in (DOUBLE: ×2 Globes
top-half, ×1.6 sink + halved coins bottom-half, none round 8). Rescue boat:
eliminated keep pinning for Globes, predict winner (locked 100), wheel token.
72 countries (tiers 20/29/23) + capitals. Pin 15s/wager 4s, ~4-min matches,
12P/8 rounds (R1–2 no elim; R3–7 elim 2/2/2/2/1; R8 3-player final).
Inside country = PERFECT (size tolerance), else km shown. Bots σ800–2000.
Currency **Globes**. Intentionally excluded: pay-to-annoy trolls,
pay-to-force-mode, chair cash multipliers. Lobby = Globe Plaza: rotating
globe, practice pin board (promise <10s), PLAY pad, shop/wheel/passport/
streak stalls, Pro portal, party pad.

## v38 state (Play-verified per handoff; user verdict = pending gate)

Working: modes panel (12P/VS AI/4P/6P/2v2/Hard 2x/Pro/Ranked/Daily, AI fill),
region+mode vote, capitals scoring, pin/LOCK IN/km reveal, hearts, sinking,
elimination, rescue boat, predict, spectate; sit-to-play chairs (6 tables,
SIT 0/4 → PLAYING verified); daily/time/like/group/streak/passport/party;
gift UI gated honestly; shop categories with NOT ON SALE at ID 0; wheel
odds printed = server table (EV fixed: 271→158 vs cost 350); CleanUI strict
grid 1600×900 (`32|240|16|1024|16|240|32`), one external-art button set
(Approved), panel/HUD anims + hover sound; saturated plaza world (hero
globe, stalls, 12 islands, layered water, Saturation 0.30/Contrast 0.13);
Natural Earth map projection-exact + pixel-verified (image delivered at
1024 — ImageRect math uses 1024, the pin-in-ocean bug).
Perf fixes applied: Baseplate deleted, CastShadow 5977→139, Neon 1089→136,
transparent 694→54, billboards 31→19. **Still over caps: parts ~5,553
(cap 3,600), collide 455 (420), lights 7 (6)** — Tier-2 mesh-join plan owed.
DataStore v3 session-only in Studio (API off) — published test owed.

## Asset IDs (Approved per handoff — verify in Studio/CONFIG before reuse)

Icons: boat 128573895752443 · chest 73538517737292 · globe 95518831683985 ·
lifebuoy 89921936406299 · pin 119779114200078 · trophy 81987805946138.
Audio: music_tropical_loop 110499941868017 · button_click 108400278897451 ·
pin_drop 72513051811446 · lock_in 88581294599609 · reveal 133483417965659 ·
splash_sink 123216346335458 · elimination 125621969565451 · win 129191347938367 ·
wheel_spin_ticks 127070579972513 · wheel_tick 108560861300697.
Models (FBX): chest 118410754463384 · globe 121607040827472 · island
117046322317846 · lifebuoy 121059961996194 · pin 104361364265973 ·
rescue_boat 80453834012535 · splash 111864035610566 · stall 93597111156598 ·
trophy 105224086802405. Decal ID ≠ image ID (InsertService resolve first).
⚠️ HERO_IMAGE_IDS are art IDs — never copy into MONETIZATION (all IDs 0).

## Monetization (all zero, gated NOT ON SALE YET)

Passes: DoubleGlobes "2x Globes", VIP, ProAccess. Dev products:
LifebuoyRevive, SpinsPack +5, ShieldPack +3, GlobesPack +1,000.
Idempotent ProcessReceipt, ownership on join+purchase. Prices = user
decision in Creator Dashboard; agent supplies exact checklist only.

## Safety (absolute, from handoff §0/§14)

Original recreation only — no copied name/branding/art/icons/prices/audio.
Never AI realistic faces/people (user moderation warning 2026-12-23).
Never invent IDs/prices/CCU. Keys only via Secure Vault; never chat keys.
One Studio MCP client; CEO sole writer. Never publish without user order.

## Next steps (handoff §8 priority, proof-gated) — honest gaps

1. **User Play verdict on v38 — worst-screen screenshot; fix that screen
   first**, side-by-side vs reference, iterate. (Current gate.)
2. Figma allowance → design script (lobby+match 1050×620, portrait
   620×1050) → screenshot → native rebuild exact from Figma; true 16:9 +
   portrait captures (Studio viewport is a ~1360×452 strip — maximise!).
3. Map poster: region auto-zoom framing, ocean #49A9E5 family; Shape
   silhouettes for 72; VS splash cards.
4. Shop density/gloss to competitor (rainbow headers, sunburst, badges,
   stock counters — original art).
5. Perf Tier-2: joined-kit Blender re-export → ~3,300 parts, collide/
   lights under caps.
6. Lobby spectate-any-table, invite bonus, OrderedDataStore leaderboards,
   avatar thumbnail chips.
7. Published/private test: DataStore, 2-player, session locking → user
   creates products → wire IDs → purchase tests.
8. Thumbnail variants B/C, first-100 plan; publish only on user order.

Flaw history — never repeat: v7 "final" rejected; v8–v23 rejected for
misaligned/guessed UI, bland map/lighting, part-built furniture, skipping
screenshot gate, whole-game builds before a checked slice. Proven method:
**one proof element → measured from reference frames → side-by-side
screenshot → user verdict → multiply.**
