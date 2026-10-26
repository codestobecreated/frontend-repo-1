// Next 16's static export names per-segment prefetch files `__next.<a>.<b>.txt`, but on Windows it joins the
// segment path with "\" before swapping "/" for ".", so the files land in nested folders
// (`__next.business/caas.txt`) and the router's prefetches 404. Flatten them back into the dotted names.
// No-op on Linux/macOS builds, where nothing is nested.
import { promises as fs } from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] || "out");

async function filesUnder(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? filesUnder(path.join(dir, e.name)) : [path.join(dir, e.name)]))
  );
  return nested.flat();
}

async function walk(dir) {
  let moved = 0;
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (!entry.name.startsWith("__next.")) {
      moved += await walk(full);
      continue;
    }
    for (const file of await filesUnder(full)) {
      const rel = path.relative(full, file).split(path.sep).join(".");
      await fs.rename(file, path.join(dir, `${entry.name}.${rel}`));
      moved++;
    }
    await fs.rm(full, { recursive: true, force: true });
  }
  return moved;
}

try {
  await fs.access(OUT);
  const moved = await walk(OUT);
  if (moved) console.log(`fix-segment-files: flattened ${moved} prefetch files in ${OUT}`);
} catch (err) {
  if (err.code !== "ENOENT") throw err;
}
