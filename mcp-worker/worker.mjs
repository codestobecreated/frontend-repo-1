// Relux Electric read-only MCP server, run as a Cloudflare Worker on https://reluxelectric.com/mcp.
//
// - Read-only: it searches and returns the public pages of reluxelectric.com (the Markdown copies the frontend
//   build writes next to each page, listed in /site-pages.json). It never calls the backend or the API, never
//   submits forms, has no secrets, and can only fetch pages listed in the index.
// - Transport: MCP Streamable HTTP, POST only, single JSON responses, no sessions.
// - Protocol: 2026-07-28 (per-request version in _meta, server/discover), and the older handshake versions
//   (initialize / notifications/initialized) so existing MCP clients work too.
// - No dependencies: paste this one file into the Cloudflare dashboard, or deploy with wrangler (wrangler.toml).

const SERVER_VERSION = "1.0.0";
const DEFAULT_SITE = "https://reluxelectric.com";
const MODERN_VERSION = "2026-07-28";
const LEGACY_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];
const SUPPORTED_VERSIONS = [MODERN_VERSION, ...LEGACY_VERSIONS];
const META_VERSION = "io.modelcontextprotocol/protocolVersion";
const META_CLIENT_CAPS = "io.modelcontextprotocol/clientCapabilities";
const META_SERVER_INFO = "io.modelcontextprotocol/serverInfo";

const MAX_BODY_BYTES = 64 * 1024; // requests are tiny; anything bigger is refused
const MAX_PAGE_CHARS = 60000; // longest page returned in one call (the longest built page is well under this)
const INDEX_TTL_MS = 10 * 60 * 1000; // re-read the page index every 10 minutes (new blogs/stations after a deploy)
const LIST_TTL_MS = 5 * 60 * 1000; // how long clients may cache tools/list and resources/list
const RESOURCES_PAGE_SIZE = 100;

const SERVER_INFO = {
  name: "com.reluxelectric/website",
  title: "Relux Electric",
  version: SERVER_VERSION,
  websiteUrl: "https://reluxelectric.com",
};

const INSTRUCTIONS =
  "Read-only access to the public website of Relux Electric, an EV charging station network and franchise " +
  "company in India. Use search_site to find pages, get_page to read one in full, list_charging_stations for " +
  "station locations, list_blog_posts for articles and get_company_info for company and contact details. " +
  "Everything returned is public website content; for enquiries, point people to https://reluxelectric.com/contact.";

// Server card (MCP Server Cards, SEP-2127), served by this Worker at https://reluxelectric.com/.well-known/mcp/server-card.json
// and https://reluxelectric.com/mcp/server-card. mcp-worker/server-card.json is a copy for reference (the test keeps them equal).
export const SERVER_CARD = {
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  name: "com.reluxelectric/website",
  version: SERVER_VERSION,
  title: "Relux Electric",
  description: "Read-only search of Relux Electric's public pages: EV charging stations, franchise info and blogs.",
  websiteUrl: "https://reluxelectric.com",
  icons: [{ src: "https://reluxelectric.com/favicon.png", mimeType: "image/png", sizes: ["512x512"] }],
  remotes: [
    {
      type: "streamable-http",
      url: "https://reluxelectric.com/mcp",
      supportedProtocolVersions: SUPPORTED_VERSIONS,
    },
  ],
};

const PAGE_TYPES = ["page", "listing", "blog", "business", "guide", "news", "station"];
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const TOOLS = [
  {
    name: "search_site",
    title: "Search the Relux Electric website",
    description:
      "Search the public pages of reluxelectric.com (EV charging stations, franchise and zero-investment " +
      "business models, blogs, news, guides). Returns the best matching pages with title, URL and a short summary.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", minLength: 2, maxLength: 200, description: "What to look for, e.g. 'zero investment franchise' or 'Coimbatore charging station'." },
        type: { type: "string", enum: PAGE_TYPES, description: "Only return pages of this kind." },
        limit: { type: "integer", minimum: 1, maximum: 20, default: 8 },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_page",
    title: "Read a page",
    description: "Return the full content of one reluxelectric.com page as Markdown. Accepts a path such as '/about' or a full https://reluxelectric.com URL.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", minLength: 1, maxLength: 300, description: "Page path or URL, e.g. '/business/franchise'." },
      },
      required: ["path"],
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "list_pages",
    title: "List website pages",
    description: "List the public pages of reluxelectric.com with title and URL, optionally only one kind of page.",
    inputSchema: {
      type: "object",
      properties: {
        type: { type: "string", enum: PAGE_TYPES },
        offset: { type: "integer", minimum: 0, maximum: 10000, default: 0 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 50 },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "list_charging_stations",
    title: "List Relux charging stations",
    description: "List Relux Electric EV charging station pages, optionally filtered by city or place name.",
    inputSchema: {
      type: "object",
      properties: {
        city: { type: "string", minLength: 2, maxLength: 80, description: "City or place, e.g. 'Chennai'." },
        limit: { type: "integer", minimum: 1, maximum: 200, default: 50 },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "list_blog_posts",
    title: "List blog posts",
    description: "List Relux Electric blog articles (EV charging business, franchise, technology), optionally matching a topic.",
    inputSchema: {
      type: "object",
      properties: {
        topic: { type: "string", minLength: 2, maxLength: 120 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY,
  },
  {
    name: "get_company_info",
    title: "Company and contact information",
    description: "Return Relux Electric's About and Contact pages (company overview, office, phone, email).",
    inputSchema: { type: "object", additionalProperties: false },
    annotations: READ_ONLY,
  },
];

// ---------------------------------------------------------------------------------------------------------------
// Page index (built by scripts/build-mcp-index.mjs) and page reads

let indexCache = null; // { at, site, pages, byPath }

async function loadIndex(site) {
  if (indexCache && indexCache.site === site && Date.now() - indexCache.at < INDEX_TTL_MS) return indexCache;
  const res = await fetch(`${site}/site-pages.json`, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`page index unavailable (${res.status})`);
  const data = await res.json();
  const pages = Array.isArray(data.pages) ? data.pages : [];
  const byPath = new Map(pages.map((p) => [p.path, p]));
  indexCache = { at: Date.now(), site, pages, byPath };
  return indexCache;
}

// Normalise '/about', 'about', 'https://reluxelectric.com/about/', '/about.md' or '/about?x=1' to '/about'.
// Only paths listed in the index are ever fetched, so this cannot reach anything else.
function normalisePath(input) {
  let p = String(input || "").trim();
  p = p.replace(/^https?:\/\/(www\.)?reluxelectric\.com/i, "");
  p = p.split(/[?#]/)[0];
  if (!p.startsWith("/")) p = `/${p}`;
  p = p.replace(/\.md$/i, "").replace(/\/index$/i, "/");
  if (p.length > 1) p = p.replace(/\/+$/, "");
  return p || "/";
}

async function readPage(site, page) {
  const res = await fetch(`${site}${page.md}`, { headers: { Accept: "text/markdown" } });
  if (!res.ok) throw new Error(`could not read ${page.path} (${res.status})`);
  let text = await res.text();
  if (text.length > MAX_PAGE_CHARS) text = `${text.slice(0, MAX_PAGE_CHARS)}\n\n[Page shortened. Full page: ${page.url}]`;
  return text;
}

function words(text) {
  return String(text || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter((w) => w.length > 1);
}

function search(pages, query, type, limit) {
  const terms = [...new Set(words(query))];
  if (terms.length === 0) return [];
  const scored = [];
  for (const p of pages) {
    if (type && p.type !== type) continue;
    const title = ` ${words(p.title).join(" ")} `;
    const desc = ` ${words(p.description).join(" ")} `;
    const heads = ` ${words((p.headings || []).join(" ")).join(" ")} `;
    const body = ` ${words(p.text).join(" ")} `;
    const where = ` ${words(`${p.path} ${p.city || ""}`).join(" ")} `;
    let score = 0;
    let matched = 0;
    for (const t of terms) {
      const w = ` ${t} `;
      let s = 0;
      if (title.includes(w)) s += 6; else if (title.includes(t)) s += 3;
      if (where.includes(w)) s += 4;
      if (desc.includes(w)) s += 3; else if (desc.includes(t)) s += 1;
      if (heads.includes(w)) s += 2;
      if (body.includes(w)) s += 1;
      if (s > 0) matched += 1;
      score += s;
    }
    if (matched === 0) continue;
    score *= matched / terms.length; // pages matching every word first
    scored.push({ p, score });
  }
  scored.sort((a, b) => b.score - a.score || a.p.path.localeCompare(b.p.path));
  return scored.slice(0, limit).map(({ p }) => p);
}

function summary(p) {
  const out = { title: p.title, url: p.url, type: p.type, description: p.description };
  if (p.city) out.city = p.city;
  return out;
}

function stationName(title) {
  return String(title).replace(/\s*\|\s*Relux Electric\s*$/i, "").replace(/\s+EV Charging,\s*[^,]+$/i, "").trim();
}

// ---------------------------------------------------------------------------------------------------------------
// Tool implementations. Each returns { text, structured? } or throws ToolError (reported with isError: true).

class ToolError extends Error {}
class InvalidParams extends Error {}

function intArg(args, key, def, min, max) {
  if (args[key] === undefined) return def;
  const n = args[key];
  if (!Number.isInteger(n) || n < min || n > max) throw new InvalidParams(`'${key}' must be a whole number from ${min} to ${max}`);
  return n;
}
function strArg(args, key, { required = false, min = 0, max = 300 } = {}) {
  const v = args[key];
  if (v === undefined || v === null) {
    if (required) throw new InvalidParams(`'${key}' is required`);
    return undefined;
  }
  if (typeof v !== "string" || v.trim().length < min || v.length > max) throw new InvalidParams(`'${key}' must be text of ${min} to ${max} characters`);
  return v.trim();
}
function typeArg(args) {
  const t = strArg(args, "type", { max: 20 });
  if (t !== undefined && !PAGE_TYPES.includes(t)) throw new InvalidParams(`'type' must be one of: ${PAGE_TYPES.join(", ")}`);
  return t;
}
function checkKeys(args, allowed) {
  for (const k of Object.keys(args)) if (!allowed.includes(k)) throw new InvalidParams(`unknown argument '${k}'`);
}

const TOOL_HANDLERS = {
  async search_site(args, site) {
    checkKeys(args, ["query", "type", "limit"]);
    const query = strArg(args, "query", { required: true, min: 2, max: 200 });
    const type = typeArg(args);
    const limit = intArg(args, "limit", 8, 1, 20);
    const { pages } = await loadIndex(site);
    const results = search(pages, query, type, limit).map(summary);
    const text = results.length
      ? results.map((r, i) => `${i + 1}. ${r.title}\n   ${r.url}\n   ${r.description}`).join("\n")
      : `No pages matched "${query}". Try other words, or list_pages.`;
    return { text, structured: { query, results } };
  },

  async get_page(args, site) {
    checkKeys(args, ["path"]);
    const raw = strArg(args, "path", { required: true, min: 1, max: 300 });
    const { byPath } = await loadIndex(site);
    const page = byPath.get(normalisePath(raw));
    if (!page) throw new ToolError(`No public page at "${raw}". Use search_site or list_pages to find the right path.`);
    return { text: await readPage(site, page) };
  },

  async list_pages(args, site) {
    checkKeys(args, ["type", "offset", "limit"]);
    const type = typeArg(args);
    const offset = intArg(args, "offset", 0, 0, 10000);
    const limit = intArg(args, "limit", 50, 1, 100);
    const { pages } = await loadIndex(site);
    const all = pages.filter((p) => !type || p.type === type);
    const slice = all.slice(offset, offset + limit).map(summary);
    const more = offset + slice.length < all.length;
    const text =
      slice.map((p) => `- ${p.title} (${p.type}): ${p.url}`).join("\n") +
      `\n\nShowing ${slice.length} of ${all.length}${more ? `; next offset ${offset + slice.length}` : ""}.`;
    return { text, structured: { total: all.length, offset, pages: slice, nextOffset: more ? offset + slice.length : null } };
  },

  async list_charging_stations(args, site) {
    checkKeys(args, ["city", "limit"]);
    const city = strArg(args, "city", { min: 2, max: 80 });
    const limit = intArg(args, "limit", 50, 1, 200);
    const { pages } = await loadIndex(site);
    const want = city ? words(city).join(" ") : "";
    const stations = pages
      .filter((p) => p.type === "station")
      .filter((p) => !want || ` ${words(`${p.city} ${p.title} ${p.description}`).join(" ")} `.includes(` ${want} `))
      .map((p) => ({ name: stationName(p.title), city: p.city || "", url: p.url, description: p.description }));
    const shown = stations.slice(0, limit);
    const text = shown.length
      ? shown.map((s) => `- ${s.name}${s.city ? `, ${s.city}` : ""}: ${s.url}`).join("\n") +
        `\n\n${stations.length} station page(s)${city ? ` matching "${city}"` : ""}. Live charger status is in the Relux app.`
      : `No station pages${city ? ` matching "${city}"` : ""}. All stations: https://reluxelectric.com/locations`;
    return { text, structured: { total: stations.length, stations: shown } };
  },

  async list_blog_posts(args, site) {
    checkKeys(args, ["topic", "limit"]);
    const topic = strArg(args, "topic", { min: 2, max: 120 });
    const limit = intArg(args, "limit", 20, 1, 100);
    const { pages } = await loadIndex(site);
    const posts = (topic ? search(pages, topic, "blog", limit) : pages.filter((p) => p.type === "blog").slice(0, limit)).map(summary);
    const text = posts.length
      ? posts.map((p) => `- ${p.title}: ${p.url}`).join("\n")
      : `No blog posts${topic ? ` about "${topic}"` : ""}. All posts: https://reluxelectric.com/activity-hub/blogs`;
    return { text, structured: { posts } };
  },

  async get_company_info(args, site) {
    checkKeys(args, []);
    const { byPath } = await loadIndex(site);
    const parts = [];
    for (const p of ["/about", "/contact"]) {
      const page = byPath.get(p);
      if (page) parts.push(await readPage(site, page));
    }
    if (parts.length === 0) throw new ToolError("Company pages are not available right now. See https://reluxelectric.com/about");
    return { text: parts.join("\n\n---\n\n") };
  },
};

// ---------------------------------------------------------------------------------------------------------------
// JSON-RPC / MCP

class RpcError extends Error {
  constructor(code, message, data, httpStatus) {
    super(message);
    this.code = code;
    this.data = data;
    this.httpStatus = httpStatus;
  }
}

function isModernRequest(msg) {
  return Boolean(msg.params && msg.params._meta && Object.prototype.hasOwnProperty.call(msg.params._meta, META_VERSION));
}

// Results for 2026-07-28 clients carry resultType and serverInfo; older clients get the plain result.
function finish(result, modern, cacheable = false) {
  if (!modern) return result;
  const out = { resultType: "complete", ...result, _meta: { [META_SERVER_INFO]: SERVER_INFO } };
  if (cacheable) {
    out.ttlMs = LIST_TTL_MS;
    out.cacheScope = "public";
  }
  return out;
}

const CAPABILITIES = { tools: { listChanged: false }, resources: { listChanged: false } };

async function handleMethod(msg, modern, site) {
  const params = msg.params && typeof msg.params === "object" ? msg.params : {};
  switch (msg.method) {
    case "initialize": {
      // Older handshake. Answer with the client's version when supported, otherwise our newest older version.
      const asked = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
      return {
        protocolVersion: LEGACY_VERSIONS.includes(asked) ? asked : LEGACY_VERSIONS[0],
        capabilities: CAPABILITIES,
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      };
    }
    case "server/discover":
      return finish({ supportedVersions: SUPPORTED_VERSIONS, capabilities: CAPABILITIES, instructions: INSTRUCTIONS }, true, true);
    case "ping":
      return finish({}, modern);
    case "tools/list":
      return finish({ tools: TOOLS }, modern, true);
    case "tools/call": {
      const name = params.name;
      const handler = typeof name === "string" && Object.prototype.hasOwnProperty.call(TOOL_HANDLERS, name) ? TOOL_HANDLERS[name] : null;
      if (!handler) throw new RpcError(-32602, `Unknown tool: ${String(name).slice(0, 80)}`, undefined, 400);
      const args = params.arguments === undefined ? {} : params.arguments;
      if (!args || typeof args !== "object" || Array.isArray(args)) throw new RpcError(-32602, "'arguments' must be an object", undefined, 400);
      try {
        const { text, structured } = await handler(args, site);
        const result = { content: [{ type: "text", text }], isError: false };
        if (structured) result.structuredContent = structured;
        return finish(result, modern);
      } catch (err) {
        if (err instanceof InvalidParams) throw new RpcError(-32602, `Invalid arguments for ${name}: ${err.message}`, undefined, 400);
        const message = err instanceof ToolError ? err.message : "The website content could not be read right now. Please try again.";
        return finish({ content: [{ type: "text", text: message }], isError: true }, modern);
      }
    }
    case "resources/list": {
      const { pages } = await loadIndex(site);
      const start = params.cursor === undefined ? 0 : Number.parseInt(String(params.cursor), 10);
      if (!Number.isInteger(start) || start < 0 || start > pages.length) throw new RpcError(-32602, "Invalid cursor", undefined, 400);
      const slice = pages.slice(start, start + RESOURCES_PAGE_SIZE).map((p) => ({
        uri: p.url,
        name: p.path,
        title: p.title,
        description: p.description,
        mimeType: "text/markdown",
      }));
      if (start === 0) slice.unshift({ uri: `${DEFAULT_SITE}/llms.txt`, name: "llms.txt", title: "Site guide for AI (llms.txt)", mimeType: "text/plain" });
      const result = { resources: slice };
      if (start + RESOURCES_PAGE_SIZE < pages.length) result.nextCursor = String(start + RESOURCES_PAGE_SIZE);
      return finish(result, modern, true);
    }
    case "resources/templates/list":
      return finish({ resourceTemplates: [] }, modern, true);
    case "resources/read": {
      const uri = typeof params.uri === "string" ? params.uri.slice(0, 400) : "";
      if (uri === `${DEFAULT_SITE}/llms.txt`) {
        const res = await fetch(`${site}/llms.txt`);
        if (!res.ok) throw new RpcError(-32603, "llms.txt could not be read right now", undefined, 500);
        return finish({ contents: [{ uri, mimeType: "text/plain", text: (await res.text()).slice(0, MAX_PAGE_CHARS) }] }, modern, true);
      }
      if (!/^https:\/\/(www\.)?reluxelectric\.com(\/|$)/i.test(uri)) throw new RpcError(-32602, "Resource not found", { uri }, 400);
      const { byPath } = await loadIndex(site);
      const page = byPath.get(normalisePath(uri));
      if (!page) throw new RpcError(-32602, "Resource not found", { uri }, 400);
      return finish({ contents: [{ uri: page.url, mimeType: "text/markdown", text: await readPage(site, page) }] }, modern, true);
    }
    default:
      throw new RpcError(-32601, "Method not found", undefined, 404);
  }
}

// ---------------------------------------------------------------------------------------------------------------
// HTTP

const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...BASE_HEADERS, ...extra } });
}
function rpcError(id, code, message, data, status) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return json({ jsonrpc: "2.0", id: id === undefined ? null : id, error }, status);
}

// Requests from browsers carry an Origin header. Only the site itself (and origins listed in the
// ALLOWED_ORIGINS setting, comma separated) may call the server from a browser; agents and servers send no Origin.
function originAllowed(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  const allowed = new Set(["https://reluxelectric.com", "https://www.reluxelectric.com"]);
  for (const o of String((env && env.ALLOWED_ORIGINS) || "").split(",")) if (o.trim()) allowed.add(o.trim());
  return allowed.has(origin);
}

// Header values may be sent Base64-encoded as =?base64?...?=
function headerValue(request, name) {
  const v = request.headers.get(name);
  if (v === null) return null;
  const m = v.match(/^=\?base64\?(.*)\?=$/);
  if (!m) return v;
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0)));
  } catch {
    return v;
  }
}

async function handleMcp(request, env) {
  if (request.method !== "POST") {
    return json({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Method not allowed. Use POST." } }, 405, { Allow: "POST" });
  }
  if (!originAllowed(request, env)) return rpcError(null, -32000, "Forbidden origin", undefined, 403);
  const type = (request.headers.get("Content-Type") || "").toLowerCase();
  if (!type.startsWith("application/json")) return rpcError(null, -32700, "Content-Type must be application/json", undefined, 415);
  const declared = Number(request.headers.get("Content-Length") || 0);
  if (declared > MAX_BODY_BYTES) return rpcError(null, -32600, "Request too large", undefined, 413);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return rpcError(null, -32600, "Request too large", undefined, 413);
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return rpcError(null, -32700, "Parse error", undefined, 400);
  }
  if (Array.isArray(msg)) return rpcError(null, -32600, "Batch requests are not supported", undefined, 400);
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return rpcError(msg && msg.id, -32600, "Invalid Request", undefined, 400);
  }

  // Notifications (no id): accepted with 202 and no body.
  if (!Object.prototype.hasOwnProperty.call(msg, "id")) {
    return new Response(null, { status: 202, headers: BASE_HEADERS });
  }
  const id = msg.id;
  if (id === null || (typeof id !== "string" && typeof id !== "number")) return rpcError(null, -32600, "Invalid request id", undefined, 400);

  const modern = isModernRequest(msg) || msg.method === "server/discover";
  const headerVersion = request.headers.get("MCP-Protocol-Version");

  if (modern) {
    const meta = (msg.params && msg.params._meta) || {};
    const version = meta[META_VERSION];
    if (msg.method !== "server/discover" || version !== undefined) {
      if (typeof version !== "string") return rpcError(id, -32602, `Missing _meta "${META_VERSION}"`, undefined, 400);
      if (version !== MODERN_VERSION) {
        return rpcError(id, -32022, "Unsupported protocol version", { supported: SUPPORTED_VERSIONS, requested: version }, 400);
      }
      if (headerVersion !== version) return rpcError(id, -32020, "MCP-Protocol-Version header does not match _meta", undefined, 400);
      if (!meta[META_CLIENT_CAPS] || typeof meta[META_CLIENT_CAPS] !== "object") {
        return rpcError(id, -32602, `Missing _meta "${META_CLIENT_CAPS}"`, undefined, 400);
      }
      const methodHeader = headerValue(request, "Mcp-Method");
      if (methodHeader !== msg.method) return rpcError(id, -32020, "Mcp-Method header does not match the request", undefined, 400);
      if (msg.method === "tools/call" || msg.method === "resources/read") {
        const expected = msg.method === "tools/call" ? msg.params && msg.params.name : msg.params && msg.params.uri;
        if (headerValue(request, "Mcp-Name") !== expected) return rpcError(id, -32020, "Mcp-Name header does not match the request", undefined, 400);
      }
    }
  } else if (headerVersion && !LEGACY_VERSIONS.includes(headerVersion) && msg.method !== "initialize") {
    return rpcError(id, -32022, "Unsupported protocol version", { supported: SUPPORTED_VERSIONS, requested: headerVersion }, 400);
  }

  const site = (env && env.SITE_ORIGIN) || DEFAULT_SITE;
  try {
    const result = await handleMethod(msg, modern, site);
    return json({ jsonrpc: "2.0", id, result });
  } catch (err) {
    if (err instanceof RpcError) {
      return rpcError(id, err.code, err.message, err.data, modern ? err.httpStatus || 400 : err.httpStatus === 404 ? 404 : 200);
    }
    return rpcError(id, -32603, "Internal error", undefined, 500);
  }
}

const worker = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    if (path === "/mcp") return handleMcp(request, env);
    // The server card is served here (not from the static site), so it goes live together with the server.
    if (path === "/.well-known/mcp/server-card.json" || path === "/mcp/server-card" || path === "/mcp/server-card.json") {
      if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "Method not allowed" }, 405, { Allow: "GET, HEAD" });
      return json(SERVER_CARD, 200, { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*", "X-Robots-Tag": "noindex" });
    }
    return json({ error: "Not found" }, 404);
  },
};

export default worker;
