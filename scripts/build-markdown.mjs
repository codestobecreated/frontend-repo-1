// Writes a Markdown copy next to every exported page (out/about.html -> out/about.md, out/index.html ->
// out/index.md). The server hands these to AI agents that ask for Markdown (Accept: text/markdown), see
// docs/nginx-markdown.md. Only the page's <main> content is converted: no menu, footer, scripts or styles,
// which is what makes the Markdown a fraction of the HTML's size.
//
// Usage: node scripts/build-markdown.mjs out
// No dependencies: Next's exported HTML is machine-written and well formed, so a small parser is enough.

import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SITE_URL = "https://reluxelectric.com";
const OUT_DIR = process.argv[2] || "out";

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const RAW_TEXT = new Set(["script", "style", "textarea", "title"]);
// Not page content for a reader: code, icons, controls and navigation menus/breadcrumbs.
const SKIP = new Set([
  "script", "style", "noscript", "template", "svg", "iframe", "video", "audio", "canvas", "object",
  "form", "input", "select", "textarea", "label", "nav", "dialog", "head",
]);
const BLOCK = new Set([
  "address", "article", "aside", "blockquote", "details", "div", "dl", "dd", "dt", "fieldset", "figcaption",
  "figure", "footer", "header", "hgroup", "hr", "li", "main", "ol", "p", "pre", "section", "summary", "table",
  "ul", "h1", "h2", "h3", "h4", "h5", "h6", "tr",
]);
const SKIP_FILES = new Set(["404.html", "_not-found.html"]);

// ── HTML parsing ────────────────────────────────────────────────────────────────────────────────────────────────

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
    if (code[0] === "#") {
      const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : whole;
    }
    const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—",
      rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", rarr: "→", larr: "←", bull: "•", copy: "©",
      reg: "®", trade: "™", times: "×", middot: "·", deg: "°", rupee: "₹" };
    return named[code.toLowerCase()] ?? whole;
  });
}

function parseAttrs(source) {
  const attrs = {};
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let m;
  while ((m = re.exec(source))) attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  return attrs;
}

function parse(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^>]*?)?)\s*(\/?)>|[^<]+|</g;
  let m;
  while ((m = re.exec(html))) {
    const [token, closeTag, openTag, attrSource, selfClose] = m;
    const top = stack[stack.length - 1];
    if (closeTag) {
      const tag = closeTag.toLowerCase();
      const at = stack.map((n) => n.tag).lastIndexOf(tag);
      if (at > 0) stack.length = at;
    } else if (openTag) {
      const tag = openTag.toLowerCase();
      const node = { tag, attrs: parseAttrs(attrSource || ""), children: [] };
      top.children.push(node);
      if (RAW_TEXT.has(tag)) {
        const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
        const stop = end === -1 ? html.length : end;
        const raw = html.slice(re.lastIndex, stop);
        node.children.push({ text: tag === "title" ? decodeEntities(raw) : raw });
        re.lastIndex = stop;
        const close = html.indexOf(">", stop);
        re.lastIndex = close === -1 ? html.length : close + 1;
      } else if (!VOID.has(tag) && !selfClose) {
        stack.push(node);
      }
    } else if (!token.startsWith("<!")) {
      top.children.push({ text: decodeEntities(token) });
    }
  }
  return root;
}

function find(node, test) {
  if (node.tag && test(node)) return node;
  for (const child of node.children || []) {
    const hit = find(child, test);
    if (hit) return hit;
  }
  return null;
}

function findAll(node, test, hits = []) {
  if (node.tag && test(node)) hits.push(node);
  for (const child of node.children || []) findAll(child, test, hits);
  return hits;
}

function textOf(node) {
  if (node.text !== undefined) return node.text;
  return (node.children || []).map(textOf).join("");
}

// ── Markdown rendering ──────────────────────────────────────────────────────────────────────────────────────────

function absolute(url) {
  if (!url || url.startsWith("#") || /^(mailto|tel|javascript|data):/i.test(url)) return url;
  try {
    return new URL(url, SITE_URL).toString();
  } catch {
    return url;
  }
}

function isHidden(node) {
  // data-md-skip: page furniture with no value in Markdown (in-page contents list, reading-time chips).
  return (
    node.attrs["aria-hidden"] === "true" ||
    "hidden" in node.attrs ||
    "data-md-skip" in node.attrs ||
    node.attrs.role === "presentation"
  );
}

const inlineText = (s) => s.replace(/\s+/g, " ");

function renderChildren(node, ctx) {
  return (node.children || []).map((child) => render(child, ctx)).join("");
}

function renderList(node, ctx) {
  const ordered = node.tag === "ol";
  const depth = ctx.listDepth || 0;
  let n = Number(node.attrs.start) || 1;
  const items = (node.children || [])
    .filter((c) => c.tag === "li" && !isHidden(c))
    .map((li) => {
      const body = renderChildren(li, { ...ctx, listDepth: depth + 1 })
        .replace(/\n{2,}/g, "\n")
        .trim();
      if (!body) return "";
      const marker = ordered ? `${n++}.` : "-";
      const indent = "   ".repeat(depth);
      const lines = body.split("\n");
      return `${indent}${marker} ${lines[0]}${lines.slice(1).map((l) => `\n${indent}   ${l.trimStart()}`).join("")}`;
    })
    .filter(Boolean);
  return items.length ? `\n\n${items.join("\n")}\n\n` : "";
}

function renderTable(node, ctx) {
  const rows = findAll(node, (n) => n.tag === "tr").map((tr) =>
    (tr.children || [])
      .filter((c) => c.tag === "td" || c.tag === "th")
      .map((cell) => renderChildren(cell, ctx).replace(/\s+/g, " ").replace(/\|/g, "\\|").trim())
  );
  const width = Math.max(0, ...rows.map((r) => r.length));
  if (!width) return "";
  const pad = (r) => [...r, ...Array(width - r.length).fill("")];
  const [head, ...body] = rows.map(pad);
  const line = (r) => `| ${r.join(" | ")} |`;
  return `\n\n${[line(head), line(Array(width).fill("---")), ...body.map(line)].join("\n")}\n\n`;
}

function render(node, ctx) {
  if (node.text !== undefined) return ctx.pre ? node.text : inlineText(node.text);
  const { tag } = node;
  if (SKIP.has(tag) || isHidden(node)) return "";

  switch (tag) {
    case "button": {
      // Accordion questions (FAQs) are buttons; other buttons are controls ("Show more", "Send") and are left out.
      const text = textOf(node).replace(/\s+/g, " ").trim();
      return text.endsWith("?") ? `\n\n**${text}**\n\n` : "";
    }
    case "h1": case "h2": case "h3": case "h4": case "h5": case "h6": {
      const text = renderChildren(node, ctx).replace(/\s+/g, " ").trim();
      return text ? `\n\n${"#".repeat(Number(tag[1]))} ${text}\n\n` : "";
    }
    case "p":
      return `\n\n${renderChildren(node, ctx).trim()}\n\n`;
    case "br":
      return "  \n";
    case "hr":
      return "\n\n---\n\n";
    case "strong": case "b": {
      const text = renderChildren(node, ctx);
      return text.trim() ? `**${text.trim()}**${/\s$/.test(text) ? " " : ""}` : text;
    }
    case "em": case "i": {
      const text = renderChildren(node, ctx);
      return text.trim() ? `*${text.trim()}*${/\s$/.test(text) ? " " : ""}` : text;
    }
    case "a": {
      const href = absolute(node.attrs.href || "");
      // A whole card wrapped in one link (image, date, heading, summary): its heading becomes the link text and
      // the first paragraph the description, instead of everything run together inside the brackets.
      const heading = find(node, (n) => /^h[1-6]$/.test(n.tag));
      if (heading && href && !href.startsWith("#")) {
        const title = textOf(heading).replace(/\s+/g, " ").trim();
        const para = find(node, (n) => n.tag === "p");
        const summary = para ? textOf(para).replace(/\s+/g, " ").trim() : "";
        return `\n\n[${title}](${href})${summary ? `  \n${summary}` : ""}\n\n`;
      }
      const text = renderChildren(node, ctx).replace(/\s+/g, " ").trim();
      if (!text) return "";
      if (!href || href.startsWith("#") || /^javascript:/i.test(href)) return text;
      return `[${text}](${href})`;
    }
    case "img": {
      const alt = (node.attrs.alt || "").replace(/[[\]\n]/g, " ").trim();
      const src = absolute(node.attrs.src || "");
      return alt && src && !src.startsWith("data:") ? `![${alt}](${src})` : "";
    }
    case "ul": case "ol":
      return renderList(node, ctx);
    case "table":
      return renderTable(node, ctx);
    case "blockquote": {
      const body = renderChildren(node, ctx).trim().replace(/\n{3,}/g, "\n\n");
      return body ? `\n\n${body.split("\n").map((l) => `> ${l}`).join("\n")}\n\n` : "";
    }
    case "pre":
      return `\n\n\`\`\`\n${textOf(node).replace(/\n+$/, "")}\n\`\`\`\n\n`;
    case "code":
      return ctx.pre ? textOf(node) : `\`${textOf(node)}\``;
    default: {
      const inner = renderChildren(node, ctx);
      return BLOCK.has(tag) ? `\n\n${inner}\n\n` : inner;
    }
  }
}

function tidy(markdown) {
  return markdown
    .split("\n")
    .map((l) => (/^\s*$/.test(l) ? "" : l.replace(/[ \t]+$/g, (s) => (s === "  " ? s : ""))))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ── Pages ───────────────────────────────────────────────────────────────────────────────────────────────────────

function pageUrl(file) {
  const path = relative(OUT_DIR, file).split(sep).join("/").replace(/\.html$/, "");
  return path === "index" ? `${SITE_URL}/` : `${SITE_URL}/${path}`;
}

function frontMatterValue(s) {
  return JSON.stringify(s.replace(/\s+/g, " ").trim());
}

function toMarkdown(html, file) {
  const doc = parse(html);
  const head = find(doc, (n) => n.tag === "head") || doc;
  const metas = findAll(head, (n) => n.tag === "meta");
  const robots = metas.find((m) => m.attrs.name === "robots")?.attrs.content || "";
  if (/noindex/i.test(robots)) return null;

  const body = find(doc, (n) => n.tag === "body") || doc;
  const main = find(body, (n) => n.tag === "main");
  if (!main) return null;

  const title = textOf(find(head, (n) => n.tag === "title") || { text: "" }).trim();
  const description = metas.find((m) => m.attrs.name === "description")?.attrs.content || "";
  const canonical = findAll(head, (n) => n.tag === "link" && n.attrs.rel === "canonical")[0]?.attrs.href || pageUrl(file);

  const content = tidy(render(main, {}));
  if (!content) return null;
  const lines = ["---", `title: ${frontMatterValue(title)}`];
  if (description) lines.push(`description: ${frontMatterValue(description)}`);
  lines.push(`url: ${canonical}`, "---", "", content, "");
  return lines.join("\n");
}

function htmlFiles(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name !== "_next" && !name.startsWith(".")) files.push(...htmlFiles(path));
    } else if (name.endsWith(".html") && !SKIP_FILES.has(name)) {
      files.push(path);
    }
  }
  return files;
}

let written = 0;
let htmlBytes = 0;
let mdBytes = 0;
for (const file of htmlFiles(OUT_DIR)) {
  const html = readFileSync(file, "utf8");
  const markdown = toMarkdown(html, file);
  if (!markdown) continue;
  writeFileSync(file.replace(/\.html$/, ".md"), markdown);
  written += 1;
  htmlBytes += Buffer.byteLength(html);
  mdBytes += Buffer.byteLength(markdown);
}

const mb = (n) => `${(n / 1024 / 1024).toFixed(1)} MB`;
console.log(
  `build-markdown: ${written} Markdown pages written in ${OUT_DIR} (${mb(mdBytes)} vs ${mb(htmlBytes)} of HTML, ` +
    `${Math.round((1 - mdBytes / Math.max(1, htmlBytes)) * 100)}% smaller)`
);
