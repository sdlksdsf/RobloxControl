ROBLOX STUDIO BRIDGE - quick start (Windows)
=============================================

1. Extract this ZIP anywhere (e.g. Desktop\RobloxStudioBridge).

2. Open Roblox Studio with your place. In Studio:
   Assistant > ... menu > Manage MCP Servers >
   turn ON "Enable Studio as MCP server" (green dot).
   Close anything else that already serves MCP on your PC
   (e.g. a server on port 8765) - Studio allows only ONE
   MCP connection at a time.

3. Double-click bridge.bat. Keep the black window open.
   The bridge also polls your Supabase project (settings in
   config.json) so the Arena cloud agent can send commands to
   your Studio. Outbound HTTPS only - no port forwarding and
   no Tailscale needed for that path.

4. Tell the AI in your chat: "bridge is running".
   The AI pings your Studio through the relay and starts
   building / playtesting your game from there.

Files
-----
  bridge.bat    launcher (double-click this)
  bridge.js     the bridge server (Node.js, no npm install)
  config.json   settings + relay credentials (keep private)
  luau\         probe scripts the AI can run in Studio
  token.txt     created on first run - local dashboard password

If something breaks: open the dashboard http://127.0.0.1:48741/
and check the Health button, or just ask the AI.
