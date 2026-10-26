// Static export writes generated share images as extension-less files (".../opengraph-image"), which a plain
// static server sends as application/octet-stream — WhatsApp/LinkedIn/X then show no preview.
// This copies each one to "opengraph-image.png" and points the og:image / twitter:image tags at the .png.
//
// Usage: node scripts/fix-og-images.mjs out
import { promises as fs } from "node:fs";
import path from "node:path";

const root = process.argv[2] || "out";

async function walk(dir, out = []) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "_next") await walk(p, out);
    } else out.push(p);
  }
  return out;
}

const files = await walk(root);
let images = 0;
for (const f of files) {
  if (path.basename(f) === "opengraph-image") {
    await fs.copyFile(f, `${f}.png`);
    images++;
  }
}

let pages = 0;
for (const f of files) {
  if (!f.endsWith(".html")) continue;
  const html = await fs.readFile(f, "utf8");
  if (!html.includes("/opengraph-image?")) continue;
  await fs.writeFile(f, html.replaceAll("/opengraph-image?", "/opengraph-image.png?"));
  pages++;
}

console.log(`fix-og-images: ${images} images saved as .png, ${pages} pages updated in ${path.resolve(root)}`);
