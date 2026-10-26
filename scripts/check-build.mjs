// Pre-deploy safety check for the static export. The deploy uses `rsync --delete`, so a build that came out
// short (backend API down, wrong BASE_URL) would delete live pages and turn indexed URLs into 404s.
// This fails the job before anything is uploaded when the build looks incomplete.
//
// Usage: node scripts/check-build.mjs out
// Limits can be tuned with env vars, e.g. MIN_BLOG_PAGES=20.
import { promises as fs } from "node:fs";
import path from "node:path";

const root = process.argv[2] || "out";
const MIN = {
  stations: Number(process.env.MIN_STATION_PAGES || 50),
  blogs: Number(process.env.MIN_BLOG_PAGES || 20),
  sitemapUrls: Number(process.env.MIN_SITEMAP_URLS || 150),
};
const MUST_EXIST = ["index.html", "sitemap.xml", "robots.txt", "llms.txt", "llms-full.txt", "locations.html", "business/franchise.html", "site-map.html"];

const problems = [];
const exists = (p) => fs.access(path.join(root, p)).then(() => true, () => false);
const countHtml = async (dir) => {
  try {
    return (await fs.readdir(path.join(root, dir))).filter((f) => f.endsWith(".html")).length;
  } catch {
    return 0;
  }
};

for (const f of MUST_EXIST) {
  if (!(await exists(f))) problems.push(`missing ${f}`);
}

const stations = await countHtml("locations");
const blogs = await countHtml("activity-hub/blogs");
if (stations < MIN.stations) problems.push(`only ${stations} station pages (need ${MIN.stations}+): is the locations API reachable?`);
if (blogs < MIN.blogs) problems.push(`only ${blogs} blog pages (need ${MIN.blogs}+): is the blogs API reachable?`);

let sitemapUrls = 0;
if (await exists("sitemap.xml")) {
  const xml = await fs.readFile(path.join(root, "sitemap.xml"), "utf8");
  sitemapUrls = (xml.match(/<loc>/g) || []).length;
  if (sitemapUrls < MIN.sitemapUrls) problems.push(`sitemap.xml has ${sitemapUrls} URLs (need ${MIN.sitemapUrls}+)`);
}

// A localhost API URL in the pages means the build ran against a dev backend: images and data would break live.
const home = (await exists("index.html")) ? await fs.readFile(path.join(root, "index.html"), "utf8") : "";
if (/localhost:\d+|127\.0\.0\.1/.test(home)) problems.push("index.html contains localhost URLs: build ran with a local BASE_URL");
if (/<meta name="robots" content="noindex/.test(home)) problems.push("home page is noindex");

console.log(`check-build: ${stations} station pages, ${blogs} blog pages, ${sitemapUrls} sitemap URLs`);
if (problems.length) {
  console.error("check-build FAILED, not deploying:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log("check-build: OK");
