import fs from "node:fs";
import path from "node:path";

const distDir = path.join(process.cwd(), "node_modules", "maplibre-gl", "dist");
const outDir = path.join(process.cwd(), "public", "maplibre");

if (!fs.existsSync(distDir)) {
  console.warn("[maplibre] dist folder not found, skipping worker copy.");
  process.exit(0);
}

fs.mkdirSync(outDir, { recursive: true });

const files = fs
  .readdirSync(distDir)
  .filter((name) => name.startsWith("maplibre-gl-worker") || name.startsWith("maplibre-gl-shared"));

for (const file of files) {
  if (!file.endsWith(".mjs") && !file.endsWith(".js")) continue;
  fs.copyFileSync(path.join(distDir, file), path.join(outDir, file));
  console.log(`[maplibre] Copied ${file} -> public/maplibre/${file}`);
}
