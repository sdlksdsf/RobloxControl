#!/usr/bin/env node
/**
 * Roblox Studio Bridge — zero-dependency Node.js server.
 *
 * What it does:
 *   Spawns Roblox Studio's built-in MCP server (StudioMCP.exe) and exposes it
 *   over HTTP so ANY agent on this PC or on your Tailscale tailnet can drive
 *   Studio: run Luau, start/stop Play Solo, read the console, take screenshots,
 *   search the game tree, simulate input, and playtest the game on its own.
 *
 *   Two ways to connect:
 *     1. REST  — POST /luau, POST /tool, POST /play/start, ... (see README)
 *     2. MCP-over-HTTP — POST /mcp speaks MCP JSON-RPC, so Claude Code /
 *        Cursor / Codex can add this bridge as an MCP server directly:
 *          claude mcp add --transport http roblox-studio http://<tailscale-ip>:48741/mcp
 *
 * Requirements: Node.js 18+, Roblox Studio with "Enable Studio as MCP server"
 * turned on (Assistant > ... > Manage MCP Servers). No npm install needed.
 *
 * Usage:
 *   node bridge.js [--port 48741] [--host 0.0.0.0] [--token TOKEN]
 *                  [--studio-mcp PATH] [--no-open] [--help]
 *
 * Env vars: BRIDGE_PORT, BRIDGE_HOST, BRIDGE_TOKEN, STUDIO_MCP_EXE
 */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");
const crypto = require("crypto");
const { spawn, execFile } = require("child_process");

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const HERE = __dirname;
const CONFIG_PATH = path.join(HERE, "config.json");
const TOKEN_PATH = path.join(HERE, "token.txt");
const LOG_PATH = path.join(HERE, "bridge.log");

function loadConfig() {
  let cfg = { port: 48741, host: "0.0.0.0", token: "", studioMcpExe: "" };
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      cfg = { ...cfg, ...JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")) };
    }
  } catch (e) {
    console.error("[bridge] config.json is invalid JSON, using defaults:", e.message);
  }
  return cfg;
}

const fileCfg = loadConfig();

function parseArgs() {
  const a = process.argv.slice(2);
  const out = {};
  for (let i = 0; i < a.length; i++) {
    const k = a[i];
    if (k === "--help" || k === "-h") out.help = true;
    else if (k === "--no-open") out.noOpen = true;
    else if (k.startsWith("--") && i + 1 < a.length) out[k.slice(2)] = a[++i];
  }
  return out;
}
const args = parseArgs();
if (args.help) {
  console.log(`Roblox Studio Bridge v1.0.0

Usage: node bridge.js [options]
  --port N          HTTP port (default 48741, or BRIDGE_PORT / config.json)
  --host H          Bind host (default 0.0.0.0 so Tailscale IP works)
  --token T         Bearer token (default: BRIDGE_TOKEN env, config.json, or auto-generated)
  --studio-mcp P    Path to StudioMCP.exe (default: auto-detect under %LOCALAPPDATA%\\Roblox\\Versions)
  --no-open         Do not open the dashboard in a browser
  --help            This text

Endpoints (all except /health and / need the token):
  GET  /health              { ok, mcpConnected, studios, tailscaleIp, ... }
  GET  /tools               list Studio MCP tools
  GET  /studios             list open Studio instances
  POST /luau                { code, datamodel_type: "Edit"|"Client"|"Server", studio_id?, timeoutMs? }
  POST /tool                { name, arguments: {...}, timeoutMs? }  (any Studio MCP tool)
  POST /play/start          { studio_id?, mode? }  -> start_stop_play { is_start: true }
  POST /play/stop           { studio_id? }         -> start_stop_play { is_start: false }
  GET  /play/state          -> get_studio_state
  GET  /console             -> get_console_output
  POST /screenshot          -> screen_capture
  POST /tree                { ...search_game_tree args } -> search_game_tree
  POST /inspect             { ...inspect_instance args } -> inspect_instance
  POST /mcp                 MCP JSON-RPC over HTTP (for Claude Code / Cursor / Codex)

Auth: header "Authorization: Bearer <token>" or "X-Bridge-Token: <token>".
The token is printed at startup and saved to token.txt next to this file.
`);
  process.exit(0);
}

const PORT = parseInt(args.port || process.env.BRIDGE_PORT || fileCfg.port || "48741", 10);
const HOST = args.host || process.env.BRIDGE_HOST || fileCfg.host || "0.0.0.0";
let TOKEN = args.token || process.env.BRIDGE_TOKEN || fileCfg.token || "";
if (!TOKEN && fs.existsSync(TOKEN_PATH)) {
  TOKEN = fs.readFileSync(TOKEN_PATH, "utf8").trim();
}
if (!TOKEN) {
  TOKEN = crypto.randomBytes(24).toString("hex");
  try { fs.writeFileSync(TOKEN_PATH, TOKEN + "\n", { mode: 0o600 }); } catch {}
}
const STUDIO_MCP_EXE =
  args["studio-mcp"] || process.env.STUDIO_MCP_EXE || fileCfg.studioMcpExe || "";

// ---------------------------------------------------------------------------
// Supabase relay (optional) — lets a REMOTE agent (e.g. the Arena chat) send
// commands to this bridge without being on your LAN or Tailscale: the agent
// inserts a row into a Supabase table, this bridge polls for it, executes it
// against Studio, and writes the result back. Outbound HTTPS only — nothing
// is exposed on your network for this path.
//   config.json: "relay": { "url", "key", "channel", "table?", "pollMs?" }
//   env:         BRIDGE_RELAY_URL, BRIDGE_RELAY_KEY, BRIDGE_RELAY_CHANNEL
// ---------------------------------------------------------------------------
const RELAY = (() => {
  const r = (fileCfg && fileCfg.relay) || {};
  const url = args["relay-url"] || process.env.BRIDGE_RELAY_URL || r.url || "";
  const key = args["relay-key"] || process.env.BRIDGE_RELAY_KEY || r.key || "";
  const channel =
    args["relay-channel"] || process.env.BRIDGE_RELAY_CHANNEL || r.channel || "";
  return {
    url: String(url).replace(/\/+$/, ""),
    key: String(key),
    channel: String(channel),
    table: r.table || "studio_commands",
    pollMs: Math.max(300, parseInt(r.pollMs || "1000", 10)),
    enabled: Boolean(url && key && channel),
    lastPollAt: null,
    lastError: null,
    processed: 0,
  };
})();

// ---------------------------------------------------------------------------
// Logging
// ---------------------------------------------------------------------------
const startedAt = Date.now();
function log(...parts) {
  const line = `[${new Date().toISOString()}] ${parts.join(" ")}`;
  console.log(line);
  try { fs.appendFileSync(LOG_PATH, line + "\n"); } catch {}
}

// ---------------------------------------------------------------------------
// Find StudioMCP.exe
// ---------------------------------------------------------------------------
function findStudioMcpExe() {
  if (STUDIO_MCP_EXE && fs.existsSync(STUDIO_MCP_EXE)) return STUDIO_MCP_EXE;
  const bases = [];
  if (process.env.LOCALAPPDATA) bases.push(path.join(process.env.LOCALAPPDATA, "Roblox", "Versions"));
  bases.push(path.join(os.homedir(), "AppData", "Local", "Roblox", "Versions"));
  for (const base of bases) {
    try {
      const hits = fs.readdirSync(base)
        .map((d) => path.join(base, d, "StudioMCP.exe"))
        .filter((p) => fs.existsSync(p))
        .map((p) => ({ p, m: fs.statSync(p).mtimeMs }))
        .sort((a, b) => b.m - a.m);
      if (hits.length) return hits[0].p;
    } catch {}
  }
  return null;
}

// ---------------------------------------------------------------------------
// Tailscale IP detection (best effort, never fatal)
// ---------------------------------------------------------------------------
function detectTailscaleIp(cb) {
  execFile("tailscale", ["ip", "-4"], { timeout: 4000 }, (err, stdout) => {
    if (!err && stdout && stdout.trim()) return cb(stdout.trim().split(/\s+/)[0]);
    // Fallback: any 100.x interface (Tailscale uses 100.64.0.0/10)
    try {
      const ifs = os.networkInterfaces();
      for (const name of Object.keys(ifs)) {
        for (const a of ifs[name] || []) {
          if (a.family === "IPv4" && a.address.startsWith("100.")) return cb(a.address);
        }
      }
    } catch {}
    cb(null);
  });
}

// ---------------------------------------------------------------------------
// MCP stdio client for StudioMCP.exe (serialized queue + auto-reconnect)
// ---------------------------------------------------------------------------
class StudioMcpClient {
  constructor() {
    this.proc = null;
    this.nextId = 1;
    this.pending = new Map(); // id -> {resolve, reject, timer}
    this.buffer = "";
    this.tools = [];
    this.connected = false;
    this.queue = Promise.resolve(); // serialize calls
    this.stopping = false;
  }

  start() {
    const exe = findStudioMcpExe();
    if (!exe) {
      log("[mcp] StudioMCP.exe NOT FOUND. Open Roblox Studio once (it downloads the MCP server),");
      log("[mcp] then enable it: Assistant > ... > Manage MCP Servers > Enable Studio as MCP server.");
      log("[mcp] Bridge HTTP is up; MCP calls will fail until StudioMCP.exe exists. Retrying in 10s...");
      this.retryTimer = setTimeout(() => this.start(), 10000);
      return;
    }
    log(`[mcp] starting ${exe}`);
    this.proc = spawn(exe, [], { stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
    this.proc.stdout.setEncoding("utf8");
    this.proc.stderr.on("data", (d) => log("[mcp:stderr]", String(d).trim()));
    this.proc.stdout.on("data", (d) => this.onData(d));
    this.proc.on("exit", (code) => {
      log(`[mcp] StudioMCP.exe exited (code ${code})`);
      this.connected = false;
      for (const [, p] of this.pending) { clearTimeout(p.timer); p.reject(new Error("StudioMCP.exe exited")); }
      this.pending.clear();
      if (!this.stopping) {
        log("[mcp] restarting in 2s...");
        setTimeout(() => this.start(), 2000);
      }
    });
    this.proc.on("error", (e) => log("[mcp] spawn error:", e.message));
    this.initialize().catch((e) => log("[mcp] initialize failed:", e.message));
  }

  onData(chunk) {
    this.buffer += chunk;
    let idx;
    while ((idx = this.buffer.indexOf("\n")) >= 0) {
      const line = this.buffer.slice(0, idx).trim();
      this.buffer = this.buffer.slice(idx + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.id != null && this.pending.has(msg.id)) {
        const p = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        clearTimeout(p.timer);
        p.resolve(msg);
      }
      // Server notifications (no id) are ignored by design.
    }
  }

  send(obj) {
    if (!this.proc || !this.proc.stdin) throw new Error("StudioMCP.exe is not running");
    this.proc.stdin.write(JSON.stringify(obj) + "\n");
  }

  rpc(method, params, timeoutMs = 60000) {
    const run = () => new Promise((resolve, reject) => {
      if (!this.proc) return reject(new Error("StudioMCP.exe is not running"));
      const id = this.nextId++;
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`MCP call "${method}" timed out after ${timeoutMs}ms. Is Studio open with the MCP toggle on?`));
      }, timeoutMs);
      this.pending.set(id, { resolve, reject, timer });
      try { this.send({ jsonrpc: "2.0", id, method, params }); }
      catch (e) { clearTimeout(timer); this.pending.delete(id); reject(e); }
    });
    // Serialize: StudioMCP.exe is one stdio pipe; one call at a time is safest.
    const p = this.queue.then(run, run);
    this.queue = p.catch(() => {});
    return p;
  }

  async initialize() {
    const res = await this.rpc("initialize", {
      protocolVersion: "2025-06-18",
      capabilities: {},
      clientInfo: { name: "roblox-studio-bridge", version: "1.0.0" },
    }, 15000);
    if (res.error) throw new Error("initialize error: " + JSON.stringify(res.error));
    this.send({ jsonrpc: "2.0", method: "notifications/initialized" });
    this.connected = true;
    log("[mcp] connected to StudioMCP.exe");
    this.refreshTools().catch((e) => log("[mcp] tools/list failed:", e.message));
  }

  async refreshTools() {
    const res = await this.rpc("tools/list", {}, 15000);
    if (res.result && Array.isArray(res.result.tools)) {
      this.tools = res.result.tools;
      log(`[mcp] ${this.tools.length} tools: ${this.tools.map((t) => t.name).join(", ")}`);
    }
  }

  async callTool(name, args, timeoutMs = 60000) {
    const res = await this.rpc("tools/call", { name, arguments: args || {} }, timeoutMs);
    if (res.error) return { ok: false, error: res.error, text: JSON.stringify(res.error) };
    const result = res.result || {};
    const text = (result.content || [])
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join("\n");
    const images = (result.content || [])
      .filter((c) => c.type === "image" && c.data)
      .map((c) => ({ mimeType: c.mimeType || "image/png", data: c.data }));
    return { ok: !result.isError, text, images, raw: result };
  }

  stop() {
    this.stopping = true;
    clearTimeout(this.retryTimer);
    try { this.proc && this.proc.kill(); } catch {}
  }
}

const mcp = new StudioMcpClient();

// ---------------------------------------------------------------------------
// Supabase relay — poll for pending commands, execute, write results back
// ---------------------------------------------------------------------------
function capText(s, n = 120000) {
  s = String(s == null ? "" : s);
  return s.length > n ? s.slice(0, n) + `\n...[truncated ${s.length - n} chars]` : s;
}

async function runRelayOp(op, a) {
  a = a || {};
  const asTool = (r) =>
    r.ok ? { ok: true, result: { text: capText(r.text) } } : { ok: false, error: capText(r.text || (r.error ? JSON.stringify(r.error) : "MCP call failed"), 4000) };
  switch (op) {
    case "ping":
      return {
        ok: true,
        result: {
          pong: true, bridge: "roblox-studio-bridge", mcpConnected: mcp.connected,
          tools: mcp.tools.length, at: new Date().toISOString(),
        },
      };
    case "luau": {
      if (!a.code) return { ok: false, error: "luau op requires args.code" };
      const dm = a.datamodel_type || "Edit";
      if (!["Edit", "Client", "Server"].includes(dm))
        return { ok: false, error: "datamodel_type must be Edit, Client or Server" };
      const call = { code: a.code, datamodel_type: dm };
      if (a.studio_id) call.studio_id = a.studio_id;
      return asTool(await mcp.callTool("execute_luau", call, a.timeoutMs || 60000));
    }
    case "tool": {
      if (!a.name) return { ok: false, error: "tool op requires args.name" };
      return asTool(await mcp.callTool(a.name, a.arguments || {}, a.timeoutMs || 60000));
    }
    case "play_start":
      return asTool(await mcp.callTool("start_stop_play", { is_start: true }, 60000));
    case "play_stop":
      return asTool(await mcp.callTool("start_stop_play", { is_start: false }, 60000));
    case "play_state":
      return asTool(await mcp.callTool("get_studio_state", {}, 15000));
    case "console":
      return asTool(await mcp.callTool("get_console_output", {}, 15000));
    case "studios":
      return asTool(await mcp.callTool("list_roblox_studios", {}, 15000));
    case "tools":
      return { ok: true, result: { tools: mcp.tools.map((t) => t.name) } };
    case "screenshot": {
      const rawArgs = { datamodel_type: "Edit", capture_id: `ceo-${Date.now()}`, ...(a.raw || {}) };
      if (!rawArgs.capture_id) rawArgs.capture_id = `ceo-${Date.now()}`;
      const r = await mcp.callTool("screen_capture", rawArgs, 60000);
      if (r.images && r.images.length) {
        const img = r.images[0];
        try {
          const dir = path.join(HERE, "shots");
          fs.mkdirSync(dir, { recursive: true });
          const file = path.join(dir, `${new Date().toISOString().replace(/[:.]/g, "-")}.png`);
          fs.writeFileSync(file, Buffer.from(img.data, "base64"));
          return {
            ok: r.ok,
            result: {
              saved: path.relative(HERE, file),
              bytes: Buffer.byteLength(img.data, "base64"),
              mimeType: img.mimeType,
              note: "Full image saved on the bridge PC; open it in the shots folder or the dashboard.",
            },
          };
        } catch (e) {
          return { ok: false, error: "screenshot save failed: " + e.message };
        }
      }
      return asTool(r);
    }
    case "tree":
      return asTool(await mcp.callTool("search_game_tree", a, 30000));
    case "inspect":
      return asTool(await mcp.callTool("inspect_instance", a, 30000));
    default:
      return {
        ok: false,
        error: `Unknown relay op "${op}". Valid: ping, luau, tool, play_start, play_stop, play_state, console, studios, tools, screenshot, tree, inspect`,
      };
  }
}

async function relayFetch(pathSuffix, opts) {
  const res = await fetch(RELAY.url + pathSuffix, {
    ...opts,
    headers: {
      apikey: RELAY.key,
      Authorization: `Bearer ${RELAY.key}`,
      "Content-Type": "application/json",
      ...((opts && opts.headers) || {}),
    },
  });
  return res;
}

async function relayExecute(row) {
  // Claim atomically: only proceed if we flipped pending -> running.
  const claim = await relayFetch(
    `/rest/v1/${RELAY.table}?id=eq.${row.id}&status=eq.pending`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status: "running" }),
    }
  );
  const claimed = await claim.json().catch(() => []);
  if (!Array.isArray(claimed) || !claimed.length) return; // lost the race
  log(`[relay] #${row.id} op=${row.op} running...`);
  let out;
  try {
    out = await runRelayOp(row.op, row.args || {});
  } catch (e) {
    out = { ok: false, error: capText(String((e && e.message) || e), 4000) };
  }
  const body = out.ok
    ? { status: "done", result: out.result === undefined ? null : out.result, error: null, finished_at: new Date().toISOString() }
    : { status: "error", error: capText(out.error || "unknown error", 4000), finished_at: new Date().toISOString() };
  await relayFetch(`/rest/v1/${RELAY.table}?id=eq.${row.id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  }).catch((e) => log(`[relay] #${row.id} write-back failed: ${e.message}`));
  RELAY.processed++;
  log(`[relay] #${row.id} op=${row.op} -> ${body.status}`);
}

async function relayTick() {
  if (!RELAY.enabled) return;
  try {
    const res = await relayFetch(
      `/rest/v1/${RELAY.table}?status=eq.pending&channel=eq.${encodeURIComponent(RELAY.channel)}&order=created_at.asc&limit=1`
    );
    if (!res.ok) {
      const t = await res.text().catch(() => "");
      throw new Error(`HTTP ${res.status} ${capText(t, 300)}`);
    }
    const rows = await res.json();
    RELAY.lastPollAt = new Date().toISOString();
    RELAY.lastError = null;
    if (Array.isArray(rows) && rows.length) await relayExecute(rows[0]);
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (msg !== RELAY.lastError) log(`[relay] poll error: ${msg}`);
    RELAY.lastError = msg;
  } finally {
    setTimeout(relayTick, RELAY.pollMs);
  }
}

function relayStart() {
  if (!RELAY.enabled) return;
  if (typeof fetch !== "function") {
    log("[relay] DISABLED: Node.js 18+ required for fetch (you have " + process.version + "). Update Node.js from nodejs.org.");
    RELAY.enabled = false;
    return;
  }
  log(`[relay] Supabase relay ON  table=${RELAY.table}  poll=${RELAY.pollMs}ms`);
  log(`[relay] remote agents can now send commands (url: ${RELAY.url})`);
  // Clear rows stuck in 'running' from a previous session.
  relayFetch(
    `/rest/v1/${RELAY.table}?status=eq.running&channel=eq.${encodeURIComponent(RELAY.channel)}`,
    { method: "PATCH", body: JSON.stringify({ status: "error", error: "bridge restarted", finished_at: new Date().toISOString() }) }
  )
    .then(() => relayTick())
    .catch((e) => {
      log(`[relay] startup reset failed: ${e.message}`);
      relayTick();
    });
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------
function json(res, status, obj) {
  const body = JSON.stringify(obj, null, 2);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Bridge-Token",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => { data += c; if (data.length > 5 * 1024 * 1024) req.destroy(); });
    req.on("end", () => {
      if (!data) return resolve({});
      try { resolve(JSON.parse(data)); } catch (e) { reject(new Error("Invalid JSON body")); }
    });
    req.on("error", reject);
  });
}

function authorized(req, url) {
  const h = req.headers.authorization || "";
  const bearer = h.startsWith("Bearer ") ? h.slice(7) : "";
  const header = req.headers["x-bridge-token"] || "";
  const q = url.searchParams.get("token") || "";
  return bearer === TOKEN || header === TOKEN || q === TOKEN;
}

function openBrowser(url) {
  const cmd = process.platform === "win32" ? "start" : process.platform === "darwin" ? "open" : "xdg-open";
  // A missing browser opener must never crash the bridge (async 'error'
  // event is NOT caught by try/catch around spawn).
  try {
    const child = spawn(cmd, [url], { stdio: "ignore", shell: process.platform === "win32" });
    child.on("error", () => {});
    child.unref();
  } catch {}
}

// ---------------------------------------------------------------------------
// Dashboard (GET /)
// ---------------------------------------------------------------------------
function dashboard() {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Roblox Studio Bridge</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{font-family:system-ui,Segoe UI,Arial,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#111}
h1{font-size:22px} .card{border:1px solid #ddd;border-radius:10px;padding:14px;margin:12px 0}
button{padding:8px 12px;margin:4px 4px 4px 0;border-radius:8px;border:1px solid #bbb;background:#f5f5f5;cursor:pointer}
button:hover{background:#e8e8e8} input,textarea{width:100%;box-sizing:border-box;padding:8px;border:1px solid #bbb;border-radius:8px}
pre{background:#111;color:#d6ffd6;padding:12px;border-radius:8px;overflow:auto;max-height:420px;white-space:pre-wrap}
code{background:#eee;padding:2px 6px;border-radius:6px} .ok{color:#0a7d2c;font-weight:700}.bad{color:#b00020;font-weight:700}
</style></head><body>
<h1>Roblox Studio Bridge</h1>
<p>Double-click <code>bridge.bat</code> to start. Keep Studio open with the MCP toggle on. This page talks to the bridge on this PC.</p>
<div class="card"><b>Token</b> (saved in <code>token.txt</code> — never share it)<br>
<input id="token" placeholder="paste token" style="margin-top:8px">
<p style="font-size:13px">Claude Code on this PC or your Tailscale network can also connect directly as an MCP server:<br>
<code id="mcpCmd"></code></p></div>
<div class="card">
<button onclick="run('health')">Health</button>
<button onclick="run('studios')">List Studios</button>
<button onclick="run('tools')">List Tools</button>
<button onclick="run('console')">Console Output</button>
<button onclick="run('playstate')">Play State</button>
<button onclick="run('playstart')">Start Play</button>
<button onclick="run('playstop')">Stop Play</button>
<button onclick="run('screenshot')">Screenshot</button>
</div>
<div class="card"><b>Run Luau</b> (Edit datamodel)
<textarea id="code" rows="4">return game.PlaceId</textarea>
<button onclick="runLuau()" style="margin-top:8px">Execute</button></div>
<pre id="out">Ready.</pre>
<script>
const $=id=>document.getElementById(id);
const saved=localStorage.getItem('bridgeToken')||new URLSearchParams(location.search).get('token')||'';
$('token').value=saved; $('token').onchange=()=>localStorage.setItem('bridgeToken',$('token').value);
function headers(){return {'Content-Type':'application/json','Authorization':'Bearer '+$('token').value}}
function show(o){$('out').textContent=typeof o==='string'?o:JSON.stringify(o,null,2)}
async function api(path,opts={}){const r=await fetch(path,{...opts,headers:{...headers(),...(opts.headers||{})}});const t=await r.text();try{return JSON.parse(t)}catch{return t}}
async function run(k){
  try{
    if(k==='health') show(await api('/health'));
    if(k==='studios') show(await api('/studios'));
    if(k==='tools') show(await api('/tools'));
    if(k==='console') show(await api('/console'));
    if(k==='playstate') show(await api('/play/state'));
    if(k==='playstart') show(await api('/play/start',{method:'POST',body:'{}'}));
    if(k==='playstop') show(await api('/play/stop',{method:'POST',body:'{}'}));
    if(k==='screenshot') show(await api('/screenshot',{method:'POST',body:'{}'}));
  }catch(e){show('Error: '+e.message)}
}
async function runLuau(){try{show(await api('/luau',{method:'POST',body:JSON.stringify({code:$('code').value,datamodel_type:'Edit'})}))}catch(e){show('Error: '+e.message)}}
api('/health').then(h=>{$('mcpCmd').textContent='claude mcp add --transport http roblox-studio http://'+(h.tailscaleIp||'127.0.0.1')+':'+(h.port||48741)+'/mcp --header "Authorization: Bearer '+$('token').value+'"'}).catch(()=>{});
</script></body></html>`;
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const p = url.pathname;

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Bridge-Token",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    });
    return res.end();
  }

  try {
    if (p === "/" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(dashboard());
    }
    if (p === "/health" && req.method === "GET") {
      let studios = [];
      if (mcp.connected) {
        try {
          const r = await mcp.callTool("list_roblox_studios", {}, 10000);
          try { studios = JSON.parse(r.text).studios || []; } catch {}
        } catch {}
      }
      return json(res, 200, {
        ok: true, bridge: "roblox-studio-bridge", version: "1.0.0",
        mcpConnected: mcp.connected, studioMcpExe: findStudioMcpExe(),
        studios, studioCount: studios.length,
        port: PORT, host: HOST, tailscaleIp: global.__tailscaleIp || null,
        uptimeSec: Math.round((Date.now() - startedAt) / 1000),
        tools: mcp.tools.map((t) => t.name),
        relay: RELAY.enabled
          ? { enabled: true, url: RELAY.url, table: RELAY.table, lastPollAt: RELAY.lastPollAt, lastError: RELAY.lastError, processed: RELAY.processed }
          : { enabled: false },
      });
    }

    if (!authorized(req, url)) return json(res, 401, { ok: false, error: "Missing or wrong bridge token. Send header: Authorization: Bearer <token> (see token.txt)." });

    if (p === "/tools" && req.method === "GET") {
      if (!mcp.connected) return json(res, 503, { ok: false, error: "StudioMCP.exe not connected yet. Open Studio and enable the MCP toggle." });
      await mcp.refreshTools();
      return json(res, 200, { ok: true, tools: mcp.tools });
    }

    if (p === "/studios" && req.method === "GET") {
      const r = await mcp.callTool("list_roblox_studios", {}, 15000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/luau" && req.method === "POST") {
      const b = await readBody(req);
      if (!b.code || typeof b.code !== "string") return json(res, 400, { ok: false, error: "Body needs { code: string, datamodel_type?: Edit|Client|Server, studio_id?, timeoutMs? }" });
      const dm = b.datamodel_type || b.datamodelType || "Edit";
      if (!["Edit", "Client", "Server"].includes(dm)) return json(res, 400, { ok: false, error: "datamodel_type must be Edit, Client or Server" });
      const a = { code: b.code, datamodel_type: dm };
      if (b.studio_id) a.studio_id = b.studio_id;
      const r = await mcp.callTool("execute_luau", a, b.timeoutMs || 60000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/tool" && req.method === "POST") {
      const b = await readBody(req);
      if (!b.name) return json(res, 400, { ok: false, error: "Body needs { name: string, arguments?: object, timeoutMs? }" });
      const r = await mcp.callTool(b.name, b.arguments || {}, b.timeoutMs || 60000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, tool: b.name, text: r.text, error: r.error || null });
    }

    if (p === "/play/start" && req.method === "POST") {
      const b = await readBody(req).catch(() => ({}));
      const a = { is_start: true };
      if (b.studio_id) a.studio_id = b.studio_id;
      if (b.mode) a.mode = b.mode;
      const r = await mcp.callTool("start_stop_play", a, 60000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/play/stop" && req.method === "POST") {
      const b = await readBody(req).catch(() => ({}));
      const a = { is_start: false };
      if (b.studio_id) a.studio_id = b.studio_id;
      const r = await mcp.callTool("start_stop_play", a, 60000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/play/state" && req.method === "GET") {
      const r = await mcp.callTool("get_studio_state", {}, 15000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/console" && req.method === "GET") {
      const r = await mcp.callTool("get_console_output", {}, 15000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/screenshot" && req.method === "POST") {
      const b = await readBody(req).catch(() => ({}));
      const r = await mcp.callTool("screen_capture", b || {}, 60000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/tree" && req.method === "POST") {
      const b = await readBody(req).catch(() => ({}));
      const r = await mcp.callTool("search_game_tree", b || {}, 30000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    if (p === "/inspect" && req.method === "POST") {
      const b = await readBody(req).catch(() => ({}));
      const r = await mcp.callTool("inspect_instance", b || {}, 30000);
      return json(res, r.ok ? 200 : 502, { ok: r.ok, text: r.text, error: r.error || null });
    }

    // MCP-over-HTTP: forward JSON-RPC to StudioMCP.exe so Claude Code /
    // Cursor / Codex can use this bridge as a normal MCP server.
    if (p === "/mcp" && req.method === "POST") {
      const b = await readBody(req);
      if (b.method === "initialize") {
        const r = await mcp.rpc("initialize", b.params || {}, 15000);
        return json(res, 200, r);
      }
      if (b.method === "notifications/initialized") {
        mcp.send({ jsonrpc: "2.0", method: "notifications/initialized" });
        res.writeHead(202); return res.end();
      }
      if (b.method === "tools/list") {
        const r = await mcp.rpc("tools/list", b.params || {}, 15000);
        return json(res, 200, r);
      }
      if (b.method === "tools/call") {
        const r = await mcp.rpc("tools/call", b.params || {}, 60000);
        return json(res, 200, r);
      }
      if (b.method === "ping") return json(res, 200, { jsonrpc: "2.0", id: b.id, result: {} });
      return json(res, 200, { jsonrpc: "2.0", id: b.id || null, error: { code: -32601, message: `Method not supported by bridge: ${b.method}` } });
    }
    if (p === "/mcp" && req.method === "GET") {
      return json(res, 200, { ok: true, hint: "POST MCP JSON-RPC here, or use the REST endpoints (/luau, /tool, /play/start). See bridge/README.md." });
    }

    return json(res, 404, { ok: false, error: `No route ${req.method} ${p}. Try GET / for the dashboard.` });
  } catch (e) {
    log("[http]", e.message);
    return json(res, 500, { ok: false, error: e.message });
  }
});

server.on("error", (e) => {
  if (e.code === "EADDRINUSE") {
    console.error(`\n[bridge] Port ${PORT} is already in use — the bridge may already be running.`);
    console.error(`[bridge] Open http://127.0.0.1:${PORT}/ in your browser, or stop the other bridge first.\n`);
    process.exit(1);
  }
  console.error("[bridge] server error:", e.message);
});

server.listen(PORT, HOST, () => {
  detectTailscaleIp((ip) => {
    global.__tailscaleIp = ip;
    log(`[bridge] listening on http://${HOST}:${PORT}`);
    log(`[bridge] local:     http://127.0.0.1:${PORT}/`);
    if (ip) log(`[bridge] tailscale: http://${ip}:${PORT}/  (agents on your tailnet can reach this)`);
    else log("[bridge] tailscale IP not detected (is Tailscale running? `tailscale ip -4`) — localhost still works.");
    log(`[bridge] token:     ${TOKEN}  (also saved to token.txt — keep it secret)`);
    if (ip) {
      log(`[bridge] Claude Code: claude mcp add --transport http roblox-studio http://${ip}:${PORT}/mcp --header "Authorization: Bearer ${TOKEN}"`);
    }
    log("[bridge] Keep this window open while you build. Ctrl+C to stop.");
    if (!args.noOpen) openBrowser(`http://127.0.0.1:${PORT}/?token=${TOKEN}`);
  });
  mcp.start();
  relayStart();
});

process.on("SIGINT", () => { log("[bridge] stopping..."); mcp.stop(); server.close(() => process.exit(0)); });
process.on("SIGTERM", () => { log("[bridge] stopping..."); mcp.stop(); server.close(() => process.exit(0)); });
