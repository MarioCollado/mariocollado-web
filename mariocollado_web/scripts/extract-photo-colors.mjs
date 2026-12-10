// Calcula el color dominante de cada foto de public/ y lo guarda en
// src/data/photo-colors.json. Ejecutar con: pnpm colors
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "src/data/photos.ts"), "utf8");
const srcs = [...source.matchAll(/`\$\{base\}\/([^`]+)`/g)].map((m) => m[1]);

const toHex = ({ r, g, b }) =>
  "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

const colors = {};
for (const file of srcs) {
  const { dominant } = await sharp(join(root, "public/images/photography", file)).stats();
  colors[file] = toHex(dominant);
  console.log(file, colors[file]);
}

writeFileSync(
  join(root, "src/data/photo-colors.json"),
  JSON.stringify(colors, null, 2) + "\n",
);
