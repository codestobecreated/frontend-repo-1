// Warns about heavy images in the static export. With `images.unoptimized` (required for output: export)
// Next serves every image as-is, so a 13 MB photo in public/ is a 13 MB download for every visitor.
// Resize to ≤1920 px and save as WebP/JPEG (quality ~80) before adding images to public/.
import { promises as fs } from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] || "out");
const LIMIT = 500 * 1024;
const IMAGE = /\.(png|jpe?g|webp|gif|avif)$/i;

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "_next" && entry.name !== "panel-app") yield* walk(full);
    } else if (IMAGE.test(entry.name)) {
      yield full;
    }
  }
}

try {
  const heavy = [];
  for await (const file of walk(OUT)) {
    const { size } = await fs.stat(file);
    if (size > LIMIT) heavy.push([size, path.relative(OUT, file)]);
  }
  if (heavy.length) {
    console.warn(`check-image-sizes: ${heavy.length} image(s) over ${LIMIT / 1024} KB in ${OUT}:`);
    for (const [size, file] of heavy.sort((a, b) => b[0] - a[0])) {
      console.warn(`  ${(size / 1024 / 1024).toFixed(2)} MB  /${file.split(path.sep).join("/")}`);
    }
  }
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}
