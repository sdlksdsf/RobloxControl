#!/usr/bin/env node
// Mock StudioMCP.exe for testing the bridge without Roblox Studio.
// Speaks MCP JSON-RPC over stdio. NOT shipped for real use — test only.
"use strict";
const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
const TOOLS = [
  { name: "execute_luau", description: "Run Luau", inputSchema: { type: "object" } },
  { name: "list_roblox_studios", description: "List studios", inputSchema: { type: "object" } },
  { name: "get_studio_state", description: "State", inputSchema: { type: "object" } },
  { name: "start_stop_play", description: "Play", inputSchema: { type: "object" } },
  { name: "get_console_output", description: "Console", inputSchema: { type: "object" } },
  { name: "screen_capture", description: "Screenshot", inputSchema: { type: "object" } },
  { name: "search_game_tree", description: "Tree", inputSchema: { type: "object" } },
  { name: "inspect_instance", description: "Inspect", inputSchema: { type: "object" } },
];
function send(o) { process.stdout.write(JSON.stringify(o) + "\n"); }
rl.on("line", (line) => {
  if (!line.trim()) return;
  let m; try { m = JSON.parse(line); } catch { return; }
  if (m.method === "notifications/initialized") return;
  if (m.method === "initialize") return send({ jsonrpc: "2.0", id: m.id, result: { protocolVersion: "2025-06-18", capabilities: {}, serverInfo: { name: "mock-studio", version: "1.0" } } });
  if (m.method === "tools/list") return send({ jsonrpc: "2.0", id: m.id, result: { tools: TOOLS } });
  if (m.method === "tools/call") {
    const { name, arguments: a } = m.params || {};
    let text = "";
    if (name === "list_roblox_studios") text = JSON.stringify({ studios: [{ id: "mock-1", name: "Mock Place" }] });
    else if (name === "execute_luau") text = `mock-result dm=${a.datamodel_type} code=${String(a.code).slice(0, 40)}`;
    else if (name === "get_studio_state") text = JSON.stringify({ isPlaying: false, placeId: 12345 });
    else if (name === "start_stop_play") text = JSON.stringify({ is_start: a.is_start, ok: true });
    else if (name === "get_console_output") text = "mock console: no errors";
    else if (name === "screen_capture") text = "mock screenshot (base64 omitted)";
    else text = `mock ${name} ok`;
    return send({ jsonrpc: "2.0", id: m.id, result: { content: [{ type: "text", text }], isError: false } });
  }
  send({ jsonrpc: "2.0", id: m.id, error: { code: -32601, message: "unknown method" } });
});
