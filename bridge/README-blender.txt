BLENDER BRIDGE - quick start (Windows)
========================================

Why: the AI chat in the cloud cannot reach your Tailscale IP
(100.x.x.x), so this bridge polls your Supabase project over normal
internet HTTPS and drives Blender on THIS PC. No port forwarding.

1. Open Blender (5.1+). Enable the official MCP addon:
   Edit > Preferences > tick "Allow Online Access"
   then Add-ons > MCP > "Start MCP Bridge Server".
   (There is NO N-panel button in the official addon.
    Port it listens on: 9876, localhost only.)

2. Double-click blender-bridge.bat. Keep the black window open.
   It polls table "blender_commands" in your Supabase project
   (settings in config.json, same as the Studio bridge).

3. Tell the AI in your chat: "blender bridge running".
   The AI pings Blender through the relay and can then build
   hard models in Blender on your PC: props, characters,
   scenes, renders - following the Master PDF rules (new
   collection, render-compare loops, import checks).

SAFETY - read this
------------------
The Blender MCP addon executes arbitrary Python with NO password.
  * NEVER port-forward ports 9876/9877 to the internet.
  * Only start the MCP server + this bridge during build sessions,
    and stop them when done (user starts/stops - always you).
  * The AI reviews every script before running it; work happens
    in a NEW collection - your own scene files are never touched
    unless you say so.
  * Relay commands are locked to our shared channel secret in
    config.json - keep that file private like token.txt.

Already have a Tailscale Blender gateway on :9877?
--------------------------------------------------
You can keep it for tools on your own tailnet. This bridge talks
to Blender on 127.0.0.1:9876 by default; to aim it at your gateway
instead, set "mcpHost"/"mcpPort" in config.json's blender block
(e.g. 100.82.227.91 / 9877). One MCP client at a time still applies.

Dashboard: http://127.0.0.1:48742/  (health + relay status)
Log file:  blender-bridge.log
