// Builds out/site-pages.json: the list of public pages the read-only MCP server (mcp-worker/) can search and read.
// Input is the Markdown copy of each page written by build-markdown.mjs (out/**/*.md, front matter: title,
// description, url). Nothing here calls the backend or the API: it only reads the built site.
//
// Usage: node scripts/build-mcp-index.mjs out
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] || "out");
const SITE = "https://reluxelectric.com";
const EXCERPT_CHARS = 1200; // searchable text kept per page; the full page is read with get_page

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next" || entry.name.startsWith(".")) continue;
      walk(full, files);
    } else if (entry.name.endsWith(".md")) {
      files.push(full);
    }
  }
  return files;
}

function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return { meta: {}, body: text };
  const meta = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    let value = kv[2].trim();
    if (value.startsWith('"')) {
      try { value = JSON.parse(value); } catch { value = value.replace(/^"|"$/g, ""); }
    }
    meta[kv[1]] = value;
  }
  return { meta, body: text.slice(m[0].length) };
}

// Markdown -> plain text for search snippets.
function plain(md) {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>|]/g, " ")
    .replace(/-{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pageType(p) {
  if (p === "/locations" || p === "/activity-hub/blogs" || p === "/latest-updates") return "listing";
  if (p.startsWith("/locations/")) return "station";
  if (p.startsWith("/activity-hub/blogs/")) return "blog";
  if (p.startsWith("/latest-updates/")) return "news";
  if (p.startsWith("/business")) return "business";
  if (/^\/(ev-charging-stations|ev-charging-near|highway-ev-charging|route|charge)\//.test(p)) return "guide";
  return "page";
}

// Station titles look like "Besant Nagar Beach EV Charging, Chennai | Relux Electric".
function stationCity(title) {
  const m = title.match(/,\s*([^,|]+?)\s*\|/);
  return m ? m[1].trim() : "";
}

const pages = [];
for (const file of walk(OUT)) {
  const rel = path.relative(OUT, file).split(path.sep).join("/");
  const text = fs.readFileSync(file, "utf8");
  const { meta, body } = frontMatter(text);
  if (!meta.url || !meta.url.startsWith(SITE)) continue; // only canonical pages of this site
  const urlPath = meta.url.slice(SITE.length) || "/";
  const type = pageType(urlPath);
  const headings = [...body.matchAll(/^#{1,3}\s+(.+)$/gm)].map((h) => plain(h[1])).filter(Boolean).slice(0, 12);
  const entry = {
    path: urlPath,
    url: meta.url,
    md: `/${rel}`,
    type,
    title: meta.title || "",
    description: meta.description || "",
    headings,
    text: plain(body).slice(0, EXCERPT_CHARS),
  };
  if (type === "station") entry.city = stationCity(entry.title);
  pages.push(entry);
}

// Some pages are built twice under different file names with one canonical URL (e.g. /activity-hub/blogs/33 and
// /activity-hub/blogs/<slug>, or /home and /). Keep one entry per canonical URL, preferring the file named after it.
const byPath = new Map();
for (const page of pages) {
  const own = page.md === (page.path === "/" ? "/index.md" : `${page.path}.md`);
  const kept = byPath.get(page.path);
  if (!kept || (own && kept.md !== (page.path === "/" ? "/index.md" : `${page.path}.md`))) byPath.set(page.path, page);
}
const unique = [...byPath.values()].sort((a, b) => a.path.localeCompare(b.path));
pages.length = 0;
pages.push(...unique);
const index = { site: SITE, generated: new Date().toISOString(), count: pages.length, pages };
const target = path.join(OUT, "site-pages.json");
fs.writeFileSync(target, JSON.stringify(index));
const byType = pages.reduce((acc, p) => ((acc[p.type] = (acc[p.type] || 0) + 1), acc), {});
console.log(
  `build-mcp-index: ${pages.length} pages (${Object.entries(byType).map(([k, v]) => `${v} ${k}`).join(", ")}), ` +
    `${(fs.statSync(target).size / 1024).toFixed(0)} KB -> ${target}`
);
