#!/usr/bin/env node
/**
 * mock-supabase.js — minimal in-memory PostgREST stand-in for testing the
 * bridge's Supabase relay loop WITHOUT network access.
 *
 * Implements just what the relay uses:
 *   GET    /rest/v1/studio_commands?status=eq.pending&order=created_at.asc&limit=1
 *   PATCH  /rest/v1/studio_commands?id=eq.<uuid>[&status=eq.pending]
 *   POST   /rest/v1/studio_commands          (test harness inserts commands)
 *
 * Usage: node mock-supabase.js [port]   (default 48798)
 */
"use strict";
const http = require("http");
const crypto = require("crypto");

const PORT = parseInt(process.argv[2] || "48798", 10);
const rows = [];

function applyFilters(rows, params) {
  let out = rows.slice();
  for (const [k, v] of params) {
    if (k === "order" || k === "limit" || k === "select") continue;
    if (typeof v !== "string" || !v.startsWith("eq.")) continue;
    const want = v.slice(3);
    out = out.filter((r) => String(r[k]) === want);
  }
  const order = params.get("order");
  if (order) {
    const [col, dir] = order.split(".");
    out.sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0) * (dir === "desc" ? -1 : 1));
  }
  const limit = params.get("limit");
  if (limit) out = out.slice(0, parseInt(limit, 10));
  return out;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (!url.pathname.includes("/rest/v1/")) {
    res.writeHead(404, { "Content-Type": "application/json" });
    return res.end(JSON.stringify({ message: "not found" }));
  }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    const json = (code, obj) => {
      res.writeHead(code, { "Content-Type": "application/json" });
      res.end(obj === undefined ? "" : JSON.stringify(obj));
    };
    try {
      if (req.method === "GET") {
        return json(200, applyFilters(rows, url.searchParams));
      }
      if (req.method === "POST") {
        const b = JSON.parse(body || "{}");
        const row = {
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          op: b.op,
          args: b.args || {},
          status: b.status || "pending",
          result: b.result || null,
          finished_at: null,
          ...b,
        };
        rows.push(row);
        return json(201, [row]);
      }
      if (req.method === "PATCH") {
        const b = JSON.parse(body || "{}");
        const matched = applyFilters(rows, url.searchParams);
        for (const r of matched) Object.assign(r, b);
        // PostgREST with Prefer: return=representation responds 200 + rows.
        return json(200, matched);
      }
      json(405, { message: "method not allowed" });
    } catch (e) {
      json(500, { message: String(e.message || e) });
    }
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[mock-supabase] listening on http://127.0.0.1:${PORT}/rest/v1/studio_commands`);
});
