// Local test for the MCP Worker: serves the built site (out/) on a local port, runs the Worker against it and
// checks every tool, both protocol eras and the security rules. No network, no backend, nothing is written.
//
// Usage (after `npm run build`, or with an existing out/): node mcp-worker/test.mjs [out]
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import worker, { SERVER_CARD } from "./worker.mjs";

const OUT = path.resolve(process.argv[2] || "out");
const TYPES = { ".md": "text/markdown; charset=utf-8", ".json": "application/json", ".txt": "text/plain; charset=utf-8" };

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(OUT, urlPath);
  if (!file.startsWith(OUT + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
    res.writeHead(404).end("not found");
    return;
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const SITE = `http://127.0.0.1:${server.address().port}`;
const env = { SITE_ORIGIN: SITE };

// Record every URL the Worker fetches: it must only ever read the site index, .md pages and llms.txt.
const fetched = [];
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  fetched.push(String(input instanceof Request ? input.url : input));
  return realFetch(input, init);
};

let pass = 0;
let fail = 0;
function check(name, ok, detail = "") {
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !detail ? "" : `\n        ${String(detail).slice(0, 400)}`}`);
}

const MCP = "https://reluxelectric.com/mcp";
async function call(body, headers = {}, method = "POST") {
  const init = { method, headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers } };
  if (method === "POST") init.body = typeof body === "string" ? body : JSON.stringify(body);
  const res = await worker.fetch(new Request(MCP, init), env);
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { /* not JSON */ }
  return { status: res.status, json, text, headers: res.headers };
}

let nextId = 1;
const legacy = (method, params = {}) =>
  call({ jsonrpc: "2.0", id: nextId++, method, params }, { "MCP-Protocol-Version": "2025-06-18" });
const MODERN = "2026-07-28";
const modernMeta = { "io.modelcontextprotocol/protocolVersion": MODERN, "io.modelcontextprotocol/clientCapabilities": {} };
function modern(method, params = {}, extraHeaders = {}) {
  const headers = { "MCP-Protocol-Version": MODERN, "Mcp-Method": method };
  if (method === "tools/call") headers["Mcp-Name"] = params.name;
  if (method === "resources/read") headers["Mcp-Name"] = params.uri;
  Object.assign(headers, extraHeaders); // a test may override any header with a wrong value
  return call({ jsonrpc: "2.0", id: nextId++, method, params: { ...params, _meta: modernMeta } }, headers);
}
const toolText = (r) => (r.json?.result?.content || []).map((c) => c.text).join("\n");

// ---- Older clients (2025 handshake) ----
let r = await legacy("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
check("legacy initialize -> version, tools+resources, serverInfo",
  r.status === 200 && r.json?.result?.protocolVersion === "2025-06-18" && r.json.result.capabilities?.tools && r.json.result.serverInfo?.name === "com.reluxelectric/website", r.text);
r = await call({ jsonrpc: "2.0", method: "notifications/initialized" }, { "MCP-Protocol-Version": "2025-06-18" });
check("notification -> 202, empty body", r.status === 202 && r.text === "", `${r.status} ${r.text}`);
r = await legacy("ping");
check("legacy ping", r.status === 200 && r.json?.result && Object.keys(r.json.result).length === 0, r.text);
r = await legacy("tools/list");
const toolNames = (r.json?.result?.tools || []).map((t) => t.name).sort().join(",");
check("legacy tools/list -> 6 read-only tools", toolNames === "get_company_info,get_page,list_blog_posts,list_charging_stations,list_pages,search_site"
  && r.json.result.tools.every((t) => t.annotations?.readOnlyHint === true && t.inputSchema?.type === "object"), toolNames);

r = await legacy("tools/call", { name: "search_site", arguments: { query: "zero investment franchise" } });
check("search_site 'zero investment franchise' finds the zero-investment page",
  !r.json?.result?.isError && (r.json.result.structuredContent?.results || []).slice(0, 3).some((x) => x.url.includes("zero-investment")), toolText(r));
r = await legacy("tools/call", { name: "search_site", arguments: { query: "Coimbatore", type: "station" } });
check("search_site with type=station returns only stations",
  !r.json?.result?.isError && (r.json.result.structuredContent?.results || []).every((x) => x.type === "station"), toolText(r));
r = await legacy("tools/call", { name: "get_page", arguments: { path: "/about" } });
check("get_page /about -> Markdown of the About page", !r.json?.result?.isError && toolText(r).includes("POWERING THE FUTURE"), toolText(r).slice(0, 200));
r = await legacy("tools/call", { name: "get_page", arguments: { path: "https://reluxelectric.com/business/franchise/" } });
check("get_page accepts a full URL with trailing slash", !r.json?.result?.isError && toolText(r).length > 200, toolText(r).slice(0, 200));
r = await legacy("tools/call", { name: "get_page", arguments: { path: "/" } });
check("get_page / -> home page", !r.json?.result?.isError && toolText(r).includes("url: https://reluxelectric.com"), toolText(r).slice(0, 200));
r = await legacy("tools/call", { name: "list_charging_stations", arguments: { city: "Chennai" } });
const st = r.json?.result?.structuredContent;
check("list_charging_stations Chennai", !r.json?.result?.isError && st?.total > 0 && st.stations.every((s) => s.url.includes("/locations/")), toolText(r).slice(0, 300));
r = await legacy("tools/call", { name: "list_charging_stations", arguments: {} });
check("list_charging_stations (all) = 125 station pages", r.json?.result?.structuredContent?.total === 125, toolText(r).slice(-200));
r = await legacy("tools/call", { name: "list_blog_posts", arguments: { topic: "franchise", limit: 5 } });
check("list_blog_posts topic=franchise", !r.json?.result?.isError && (r.json.result.structuredContent?.posts || []).length > 0, toolText(r));
r = await legacy("tools/call", { name: "list_pages", arguments: { type: "business", limit: 100 } });
check("list_pages type=business", !r.json?.result?.isError && r.json.result.structuredContent?.pages.every((p) => p.type === "business"), toolText(r).slice(0, 200));
r = await legacy("tools/call", { name: "get_company_info", arguments: {} });
check("get_company_info -> About + Contact", !r.json?.result?.isError && toolText(r).includes("reluxelectric.com/about") && toolText(r).includes("reluxelectric.com/contact"), toolText(r).slice(0, 200));

r = await legacy("resources/list");
const res1 = r.json?.result;
check("resources/list page 1 (100 + llms.txt) with nextCursor", res1?.resources?.length === 101 && res1.nextCursor === "100" && res1.resources.every((x) => x.uri.startsWith("https://reluxelectric.com")), JSON.stringify(res1).slice(0, 300));
r = await legacy("resources/list", { cursor: "200" });
check("resources/list last page", r.json?.result?.resources?.length > 0 && !r.json.result.nextCursor, r.text.slice(0, 200));
r = await legacy("resources/read", { uri: "https://reluxelectric.com/contact" });
check("resources/read contact page", r.json?.result?.contents?.[0]?.mimeType === "text/markdown" && r.json.result.contents[0].text.length > 200, r.text.slice(0, 200));
r = await legacy("resources/read", { uri: "https://reluxelectric.com/llms.txt" });
check("resources/read llms.txt", r.json?.result?.contents?.[0]?.text?.length > 100, r.text.slice(0, 200));
r = await legacy("resources/templates/list");
check("resources/templates/list (empty)", Array.isArray(r.json?.result?.resourceTemplates), r.text);

// ---- 2026-07-28 clients ----
r = await call({ jsonrpc: "2.0", id: nextId++, method: "server/discover", params: { _meta: modernMeta } }, { "MCP-Protocol-Version": MODERN, "Mcp-Method": "server/discover" });
check("server/discover -> supportedVersions, capabilities, resultType",
  r.status === 200 && r.json?.result?.resultType === "complete" && r.json.result.supportedVersions?.includes(MODERN) && r.json.result.capabilities?.tools, r.text);
r = await modern("tools/list");
check("modern tools/list -> resultType, ttlMs, cacheScope, serverInfo",
  r.json?.result?.resultType === "complete" && r.json.result.ttlMs > 0 && r.json.result.cacheScope === "public" && r.json.result._meta?.["io.modelcontextprotocol/serverInfo"]?.name, r.text.slice(0, 300));
r = await modern("tools/call", { name: "search_site", arguments: { query: "CaaS charger as a service" } });
check("modern tools/call search_site", r.status === 200 && r.json?.result?.resultType === "complete" && !r.json.result.isError, r.text.slice(0, 300));
r = await modern("resources/read", { uri: "https://reluxelectric.com/about" });
check("modern resources/read", r.status === 200 && r.json?.result?.contents?.[0]?.text?.includes("POWERING"), r.text.slice(0, 200));
r = await modern("tools/list", {}, { "Mcp-Method": "tools/call" });
check("modern: Mcp-Method header mismatch -> 400 / -32020", r.status === 400 && r.json?.error?.code === -32020, r.text);
r = await call({ jsonrpc: "2.0", id: nextId++, method: "tools/list", params: { _meta: modernMeta } }, { "Mcp-Method": "tools/list" });
check("modern: missing MCP-Protocol-Version header -> 400 / -32020", r.status === 400 && r.json?.error?.code === -32020, r.text);
r = await call({ jsonrpc: "2.0", id: nextId++, method: "tools/list", params: { _meta: { ...modernMeta, "io.modelcontextprotocol/protocolVersion": "2099-01-01" } } }, { "MCP-Protocol-Version": "2099-01-01", "Mcp-Method": "tools/list" });
check("modern: unknown version -> 400 / -32022 with supported list", r.status === 400 && r.json?.error?.code === -32022 && r.json.error.data?.supported?.includes(MODERN), r.text);
r = await call({ jsonrpc: "2.0", id: nextId++, method: "tools/list", params: { _meta: { "io.modelcontextprotocol/protocolVersion": MODERN } } }, { "MCP-Protocol-Version": MODERN, "Mcp-Method": "tools/list" });
check("modern: missing clientCapabilities -> 400 / -32602", r.status === 400 && r.json?.error?.code === -32602, r.text);
r = await modern("tools/call", { name: "get_page", arguments: { path: "/about" } }, { "Mcp-Name": "search_site" });
check("modern: Mcp-Name mismatch -> 400 / -32020", r.status === 400 && r.json?.error?.code === -32020, r.text);
r = await modern("no/such-method");
check("modern: unknown method -> 404 / -32601", r.status === 404 && r.json?.error?.code === -32601, r.text);

// ---- Security ----
r = await call(null, {}, "GET");
check("GET /mcp -> 405, Allow: POST", r.status === 405 && r.headers.get("Allow") === "POST", r.status);
r = await call({ jsonrpc: "2.0", id: 1, method: "tools/list" }, { Origin: "https://evil.example" });
check("foreign Origin -> 403", r.status === 403, r.status);
r = await call({ jsonrpc: "2.0", id: 1, method: "tools/list" }, { Origin: "https://reluxelectric.com" });
check("site's own Origin -> allowed", r.status === 200, r.status);
r = await call("{}", { "Content-Type": "text/plain" });
check("wrong Content-Type -> 415", r.status === 415, r.status);
r = await call(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: { pad: "x".repeat(70000) } }));
check("body over 64 KB -> 413", r.status === 413, r.status);
r = await call("{not json");
check("broken JSON -> 400 / -32700", r.status === 400 && r.json?.error?.code === -32700, r.text);
r = await call([{ jsonrpc: "2.0", id: 1, method: "tools/list" }]);
check("batch array -> refused", r.status === 400 && r.json?.error?.code === -32600, r.text);
r = await legacy("tools/call", { name: "submit_enquiry", arguments: {} });
check("unknown tool -> -32602 (no write tools exist)", r.json?.error?.code === -32602, r.text);
for (const bad of ["../../etc/passwd", "/../backend-repo-2/.env", "/admin-panel", "https://evil.example/x", "/.well-known/../../private", "/site-pages.json", "file:///etc/passwd"]) {
  r = await legacy("tools/call", { name: "get_page", arguments: { path: bad } });
  check(`get_page refuses ${bad}`, r.json?.result?.isError === true && toolText(r).startsWith("No public page"), toolText(r));
}
for (const bad of ["https://evil.example/about", "file:///etc/passwd", "https://reluxelectric.com/../../etc/passwd", "https://reluxelectric.com/admin-panel"]) {
  r = await legacy("resources/read", { uri: bad });
  check(`resources/read refuses ${bad}`, r.json?.error?.code === -32602, r.text);
}
r = await legacy("tools/call", { name: "search_site", arguments: { query: "x".repeat(500) } });
check("search_site: over-long query refused", r.json?.error?.code === -32602, r.text);
r = await legacy("tools/call", { name: "search_site", arguments: { query: "franchise", extra: 1 } });
check("unknown argument refused", r.json?.error?.code === -32602, r.text);
r = await legacy("tools/call", { name: "list_pages", arguments: { limit: 100000 } });
check("out-of-range limit refused", r.json?.error?.code === -32602, r.text);
const outside = fetched.filter((u) => !u.startsWith(SITE + "/") || !/(\/site-pages\.json|\.md|\/llms\.txt)$/.test(u));
check(`Worker fetched only index / .md / llms.txt on the site (${fetched.length} fetches)`, outside.length === 0, outside.join(", "));

// ---- Server card ----
const cardRes = await worker.fetch(new Request("https://reluxelectric.com/mcp/server-card"), env);
const card = await cardRes.json();
const staticCard = JSON.parse(fs.readFileSync(new URL("./server-card.json", import.meta.url), "utf8"));
check("GET /mcp/server-card = server-card.json file", cardRes.status === 200 && JSON.stringify(card) === JSON.stringify(staticCard) && JSON.stringify(card) === JSON.stringify(SERVER_CARD));
check("card: required fields and limits",
  card.$schema === "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json" && /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/.test(card.name)
  && card.version && card.description.length >= 1 && card.description.length <= 100 && card.remotes[0].type === "streamable-http" && card.remotes[0].url === MCP, JSON.stringify(card));
const wk = await worker.fetch(new Request("https://reluxelectric.com/.well-known/mcp/server-card.json"), env);
check("GET /.well-known/mcp/server-card.json -> 200 card", wk.status === 200 && (await wk.json()).name === SERVER_CARD.name, wk.status);
const wkPost = await worker.fetch(new Request("https://reluxelectric.com/.well-known/mcp/server-card.json", { method: "POST", body: "{}" }), env);
check("POST to the card -> 405", wkPost.status === 405, wkPost.status);
const other = await worker.fetch(new Request("https://reluxelectric.com/mcp-something"), env);
check("other paths -> 404", other.status === 404, other.status);

server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
