#!/usr/bin/env node
/**
 * Bridge CLI client (Node, zero deps).
 *   node bridge-client.mjs health
 *   node bridge-client.mjs studios
 *   node bridge-client.mjs tools
 *   node bridge-client.mjs luau "return game.PlaceId" [--dm Edit|Client|Server]
 *   node bridge-client.mjs luau-file probe.luau [--dm Server]
 *   node bridge-client.mjs play start|stop|state
 *   node bridge-client.mjs console
 *   node bridge-client.mjs screenshot
 *   node bridge-client.mjs tool <name> '<json-args>'
 *   node bridge-client.mjs playtest [--seconds 8]   (start, wait, console, stop, report)
 *
 * Options: --url http://127.0.0.1:48741  --token TOKEN
 * Token defaults: BRIDGE_TOKEN env, then token.txt next to this file.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
function opt(name, def) {
  const i = argv.indexOf(name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
}
const URL = opt("--url", process.env.BRIDGE_URL || "http://127.0.0.1:48741").replace(/\/$/, "");
let TOKEN = opt("--token", process.env.BRIDGE_TOKEN || "");
if (!TOKEN) {
  try { TOKEN = fs.readFileSync(path.join(HERE, "token.txt"), "utf8").trim(); } catch {}
}
const positional = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--url" && argv[i - 1] !== "--token" && argv[i - 1] !== "--dm" && argv[i - 1] !== "--seconds");

async function api(p, method = "GET", body) {
  const r = await fetch(URL + p, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${TOKEN}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  try { return JSON.parse(t); } catch { return t; }
}
function show(o) { console.log(typeof o === "string" ? o : JSON.stringify(o, null, 2)); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const cmd = positional[0] || "health";
try {
  if (cmd === "health") show(await api("/health"));
  else if (cmd === "studios") show(await api("/studios"));
  else if (cmd === "tools") show(await api("/tools"));
  else if (cmd === "console") show(await api("/console"));
  else if (cmd === "screenshot") show(await api("/screenshot", "POST", {}));
  else if (cmd === "luau") {
    const code = positional.slice(1).join(" ");
    if (!code) { console.error('Usage: luau "return game.PlaceId"'); process.exit(1); }
    show(await api("/luau", "POST", { code, datamodel_type: opt("--dm", "Edit") }));
  } else if (cmd === "luau-file") {
    const code = fs.readFileSync(positional[1], "utf8");
    show(await api("/luau", "POST", { code, datamodel_type: opt("--dm", "Edit") }));
  } else if (cmd === "play") {
    const sub = positional[1];
    if (sub === "start") show(await api("/play/start", "POST", {}));
    else if (sub === "stop") show(await api("/play/stop", "POST", {}));
    else show(await api("/play/state"));
  } else if (cmd === "tool") {
    const name = positional[1];
    const args = positional[2] ? JSON.parse(positional[2]) : {};
    show(await api("/tool", "POST", { name, arguments: args }));
  } else if (cmd === "playtest") {
    const seconds = parseInt(opt("--seconds", "8"), 10);
    console.log(`[playtest] starting Play Solo for ${seconds}s...`);
    show(await api("/play/start", "POST", {}));
    await sleep(seconds * 1000);
    console.log("[playtest] console output:");
    show(await api("/console"));
    console.log("[playtest] play state:");
    show(await api("/play/state"));
    console.log("[playtest] stopping...");
    show(await api("/play/stop", "POST", {}));
    console.log("[playtest] done. Check the console output above for errors.");
  } else {
    console.error(`Unknown command: ${cmd}\nSee the header of this file for usage.`);
    process.exit(1);
  }
} catch (e) {
  console.error(`Bridge unreachable at ${URL} — is bridge.bat running? (${e.message})`);
  process.exit(1);
}
