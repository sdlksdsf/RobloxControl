#!/usr/bin/env node
/*
 * blender-bridge.js — Roblox Studio Bridge companion for Blender on YOUR PC.
 *
 * Why: cloud AI sandboxes cannot reach Tailscale IPs (100.x.x.x) — proven by
 * timeout. So this bridge runs on your PC, talks to the official Blender Lab
 * MCP addon on 127.0.0.1:9876 (localhost, tailnet not needed), and polls a
 * Supabase table (blender_commands) over outbound HTTPS for commands from the
 * CEO chat. Same relay pattern as bridge.js (Studio).
 *
 * Blender Lab MCP protocol (official addon, verified live 2026-12-29):
 * TCP, null-byte-delimited JSON.
 * Request:  {"type":"execute","code":"<python>","strict_json":true} + "\0"
 * Response: {"status":"ok","result":{...}} + "\0", or
 *           {"status":"error","message":"..."} + "\0".
 * Code runs with exec() in Blender; leave the answer in a dict named
 * `result`. Omitting "type" earns: {"status":"error","message":
 * "Unknown request type: None"}.
 *
 * SAFETY (Master PDF §1/§14): the Blender MCP executes arbitrary Python with
 * no addon authentication. This bridge binds its HTTP API to 127.0.0.1 only,
 * the relay requires the shared channel secret, and the user starts/stops it.
 * NEVER port-forward 9876/9877. Lead reviews every script; work in a NEW
 * collection; never destroy the user's scene.
 *
 * Relay ops: ping, exec {code}, info, render {filepath, samples?, engine?}
 * Local HTTP (127.0.0.1:48742, token): GET /health, POST /exec {code}
 * Env: BLENDER_MCP_HOST, BLENDER_MCP_PORT, BLENDER_BRIDGE_PORT, BLENDER_TOKEN,
 *      BLENDER_RELAY_TABLE, BRIDGE_RELAY_URL, BRIDGE_RELAY_KEY,
 *      BRIDGE_RELAY_CHANNEL, BRIDGE_RELAY_POLL_MS
 * Config: bridge/config.json -> "blender" block + shared "relay" block.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const http = require("http");
const net = require("net");
const crypto = require("crypto");

const HERE = __dirname;
const LOG_FILE = path.join(HERE, "blender-bridge.log");

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  try { fs.appendFileSync(LOG_FILE, line + "\n"); } catch {}
}
function capText(s, n = 120000) {
  s = String(s == null ? "" : s);
  return s.length > n ? s.slice(0, n) + `\n...[truncated ${s.length - n} chars]` : s;
}

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
function loadFileCfg() {
  try {
    const p = path.join(HERE, "config.json");
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch (e) { log("[blender-bridge] config.json parse error: " + e.message); }
  return {};
}
const fileCfg = loadFileCfg();
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith("--")) args[a.slice(2)] = process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
}
const bcfg = fileCfg.blender || {};
const MCP_HOST = process.env.BLENDER_MCP_HOST || bcfg.mcpHost || "127.0.0.1";
const MCP_PORT = parseInt(process.env.BLENDER_MCP_PORT || bcfg.mcpPort || "9876", 10);
const HTTP_PORT = parseInt(process.env.BLENDER_BRIDGE_PORT || bcfg.port || "48742", 10);
const HTTP_HOST = process.env.BLENDER_BRIDGE_HOST || bcfg.host || "127.0.0.1";

const relayCfg = fileCfg.relay || {};
const RELAY = {
  url: (process.env.BRIDGE_RELAY_URL || relayCfg.url || "").replace(/\/+$/, ""),
  key: process.env.BRIDGE_RELAY_KEY || relayCfg.key || "",
  channel: process.env.BRIDGE_RELAY_CHANNEL || relayCfg.channel || "",
  table: process.env.BLENDER_RELAY_TABLE || bcfg.table || "blender_commands",
  pollMs: parseInt(process.env.BRIDGE_RELAY_POLL_MS || relayCfg.pollMs || "1000", 10),
  enabled: false,
  lastPollAt: null,
  lastError: null,
  processed: 0,
};
RELAY.enabled = !!(RELAY.url && RELAY.key && RELAY.channel);

// Token: env > config > blender-token.txt > generate
function loadToken() {
  if (process.env.BLENDER_TOKEN) return process.env.BLENDER_TOKEN;
  if (bcfg.token) return bcfg.token;
  const p = path.join(HERE, "blender-token.txt");
  try {
    if (fs.existsSync(p)) { const t = fs.readFileSync(p, "utf8").trim(); if (t) return t; }
    const t = crypto.randomBytes(18).toString("hex");
    fs.writeFileSync(p, t + "\n");
    return t;
  } catch { return crypto.randomBytes(18).toString("hex"); }
}
const TOKEN = loadToken();

// ---------------------------------------------------------------------------
// Blender Lab MCP client (TCP, null-byte-delimited JSON)
// ---------------------------------------------------------------------------
function probeBlender(timeoutMs = 2500) {
  return new Promise((resolve) => {
    const sock = net.connect({ host: MCP_HOST, port: MCP_PORT });
    const done = (v) => { try { sock.destroy(); } catch {} resolve(v); };
    sock.setTimeout(timeoutMs);
    sock.once("connect", () => done(true));
    sock.once("timeout", () => done(false));
    sock.once("error", () => done(false));
  });
}

function callBlender(code, timeoutMs = 120000) {
  return new Promise((resolve, reject) => {
    const sock = net.connect({ host: MCP_HOST, port: MCP_PORT });
    let buf = "";
    let settled = false;
    const fail = (e) => {
      if (settled) return; settled = true;
      try { sock.destroy(); } catch {}
      let msg = String((e && e.message) || e);
      if (/ECONNREFUSED|ENOTFOUND|EHOSTUNREACH|ETIMEDOUT/i.test(msg)) {
        msg = `Blender MCP not reachable at ${MCP_HOST}:${MCP_PORT} (${msg}). ` +
          "Open Blender, then: Preferences → Allow Online Access ON → Add-ons → MCP → Start MCP Bridge Server.";
      }
      reject(new Error(msg));
    };
    sock.setTimeout(timeoutMs);
    sock.once("timeout", () => fail(new Error(`Blender MCP timeout after ${timeoutMs}ms`)));
    sock.once("error", fail);
    sock.once("connect", () => {
      sock.write(JSON.stringify({ type: "execute", code, strict_json: true }) + "\0");
    });
    sock.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const idx = buf.indexOf("\0");
      if (idx < 0) return;
      const frame = buf.slice(0, idx).trim();
      if (!frame) return;
      let parsed;
      try { parsed = JSON.parse(frame); }
      catch { // non-JSON reply: treat raw text as the result
        if (!settled) { settled = true; try { sock.destroy(); } catch {} resolve(frame); }
        return;
      }
      if (settled) return; settled = true;
      try { sock.destroy(); } catch {}
      if (parsed && typeof parsed === "object" && parsed.status === "error") {
        reject(new Error("Blender error: " + (parsed.message || JSON.stringify(parsed))));
        return;
      }
      if (parsed && typeof parsed === "object" && "error" in parsed && parsed.error != null) {
        reject(new Error("Blender error: " + (typeof parsed.error === "string" ? parsed.error : JSON.stringify(parsed.error))));
        return;
      }
      if (parsed && typeof parsed === "object" && "result" in parsed) resolve(parsed.result);
      else if (parsed && typeof parsed === "object" && "response" in parsed) resolve(parsed.response);
      else resolve(parsed);
    });
    sock.once("close", () => {
      if (!settled && buf.trim()) {
        try { const p = JSON.parse(buf.trim()); settled = true; resolve(p && "result" in p ? p.result : p); return; } catch {}
      }
      if (!settled) fail(new Error("Blender MCP connection closed without a response"));
    });
  });
}

// ---------------------------------------------------------------------------
// Relay ops
// ---------------------------------------------------------------------------
async function runRelayOp(op, a) {
  a = a || {};
  switch (op) {
    case "ping": {
      const reachable = await probeBlender(2500);
      return {
        ok: true,
        result: {
          pong: true, bridge: "blender-bridge",
          blenderMcp: `${MCP_HOST}:${MCP_PORT}`, blenderReachable: reachable,
          at: new Date().toISOString(),
        },
      };
    }
    case "exec": {
      if (!a.code || typeof a.code !== "string") return { ok: false, error: "exec op requires args.code (python string)" };
      const out = await callBlender(a.code, a.timeoutMs || 120000);
      const text = typeof out === "string" ? capText(out) : out;
      if (typeof text === "string" && text.length > 120000) return { ok: true, result: { output: capText(text) } };
      return { ok: true, result: { output: text === undefined ? null : text } };
    }
    case "info": {
      const code = [
        "import bpy",
        "result = {}",
        "result['version'] = bpy.app.version_string",
        "result['scene'] = bpy.context.scene.name",
        "result['objects'] = len(bpy.data.objects)",
        "result['active_collection'] = bpy.context.collection.name",
      ].join("\n");
      const out = await callBlender(code, a.timeoutMs || 30000);
      return { ok: true, result: { info: out === undefined ? null : out } };
    }
    case "render": {
      if (!a.filepath || typeof a.filepath !== "string") return { ok: false, error: "render op requires args.filepath (absolute path on the bridge PC, e.g. C:/renders/shot.png)" };
      const lines = [
        "import bpy",
        "scene = bpy.context.scene",
        `scene.render.filepath = ${JSON.stringify(a.filepath)}`,
        "scene.render.image_settings.file_format = 'PNG'",
      ];
      if (a.engine) lines.push(`scene.render.engine = ${JSON.stringify(String(a.engine))}`);
      if (a.samples) lines.push(`scene.cycles.samples = ${parseInt(a.samples, 10) || 32}`);
      lines.push("bpy.ops.render.render(write_still=True)");
      lines.push("result = {}", "result['rendered'] = scene.render.filepath");
      const out = await callBlender(lines.join("\n"), a.timeoutMs || 600000);
      return { ok: true, result: { output: out === undefined ? null : out } };
    }
    default:
      return {
        ok: false,
        error: `Unknown relay op "${op}". Valid: ping, exec, info, render`,
      };
  }
}

// ---------------------------------------------------------------------------
// Supabase relay (same pattern as bridge.js)
// ---------------------------------------------------------------------------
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
  if (!RELAY.enabled) {
    log("[relay] DISABLED: relay url/key/channel not configured (bridge/config.json). Local HTTP API still works.");
    return;
  }
  if (typeof fetch !== "function") {
    log("[relay] DISABLED: Node.js 18+ required for fetch (you have " + process.version + "). Update Node.js from nodejs.org.");
    RELAY.enabled = false;
    return;
  }
  log(`[relay] Supabase relay ON  table=${RELAY.table}  poll=${RELAY.pollMs}ms`);
  // Requeue rows stuck in 'running' from a previous session.
  relayFetch(
    `/rest/v1/${RELAY.table}?status=eq.running&channel=eq.${encodeURIComponent(RELAY.channel)}`,
    { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ status: "pending" }) }
  ).then((r) => r.json().catch(() => [])).then((rows) => {
    if (Array.isArray(rows) && rows.length) log(`[relay] requeued ${rows.length} stuck row(s)`);
  }).catch(() => {});
  setTimeout(relayTick, 250);
}

// ---------------------------------------------------------------------------
// Local HTTP API (127.0.0.1 only)
// ---------------------------------------------------------------------------
function authorized(req, url) {
  const h = req.headers.authorization || "";
  const bearer = h.startsWith("Bearer ") ? h.slice(7) : "";
  const header = req.headers["x-blender-token"] || "";
  const q = url.searchParams.get("token") || "";
  return bearer === TOKEN || header === TOKEN || q === TOKEN;
}
function json(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json" });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve) => {
    let b = "";
    req.on("data", (c) => { b += c; if (b.length > 2_000_000) req.destroy(); });
    req.on("end", () => { try { resolve(JSON.parse(b || "{}")); } catch { resolve({}); } });
  });
}
function dashboard() {
  return `<!doctype html><title>Blender Bridge</title>
<body style="font-family:system-ui;background:#111;color:#eee;padding:24px">
<h1>Blender Bridge</h1><pre id="h">loading…</pre>
<script>async function f(){try{const r=await fetch('/health');document.getElementById('h').textContent=JSON.stringify(await r.json(),null,2);}catch(e){document.getElementById('h').textContent='bridge not responding: '+e;}}f();setInterval(f,3000);</script>
</body>`;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  try {
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(dashboard());
    }
    if (req.method === "GET" && url.pathname === "/health") {
      const reachable = await probeBlender(1200);
      return json(res, 200, {
        ok: true, bridge: "blender-bridge", version: process.version,
        blenderMcp: `${MCP_HOST}:${MCP_PORT}`, blenderReachable: reachable,
        relay: { enabled: RELAY.enabled, table: RELAY.table, lastPollAt: RELAY.lastPollAt, lastError: RELAY.lastError, processed: RELAY.processed },
      });
    }
    if (req.method === "POST" && url.pathname === "/exec") {
      if (!authorized(req, url)) return json(res, 401, { ok: false, error: "bad token" });
      const b = await readBody(req);
      if (!b.code) return json(res, 400, { ok: false, error: "body.code (python) required" });
      const out = await callBlender(String(b.code), b.timeoutMs || 120000);
      return json(res, 200, { ok: true, output: typeof out === "string" ? capText(out) : (out === undefined ? null : out) });
    }
    return json(res, 404, { ok: false, error: "not found — try GET /health or POST /exec" });
  } catch (e) {
    return json(res, 500, { ok: false, error: String((e && e.message) || e) });
  }
});

function openBrowser(url) {
  const cmd = process.platform === "win32" ? "start" : process.platform === "darwin" ? "open" : "xdg-open";
  try {
    const { spawn } = require("child_process");
    const child = spawn(cmd, [url], { stdio: "ignore", shell: process.platform === "win32" });
    child.on("error", () => {}); // a missing opener must never crash the bridge
    child.unref();
  } catch {}
}

server.listen(HTTP_PORT, HTTP_HOST, () => {
  log(`[blender-bridge] listening on http://${HTTP_HOST}:${HTTP_PORT}/ (localhost only)`);
  log(`[blender-bridge] Blender MCP target: ${MCP_HOST}:${MCP_PORT}`);
  log(`[blender-bridge] token: ${TOKEN} (also in blender-token.txt — keep secret)`);
  log("[blender-bridge] Keep Blender open with the MCP bridge server started, and keep this window open.");
  relayStart();
  if (!args.noOpen) openBrowser(`http://${HTTP_HOST}:${HTTP_PORT}/?token=${TOKEN}`);
});

process.on("SIGINT", () => { log("[blender-bridge] stopping..."); server.close(() => process.exit(0)); });
process.on("SIGTERM", () => { log("[blender-bridge] stopping..."); server.close(() => process.exit(0)); });
