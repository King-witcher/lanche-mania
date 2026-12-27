// art/svg/<folder>/<name>.svg → art/sprites/<folder>/<name>.png and its WebP in public/, for the names given.
// A name is a person's key (all the poses) or a single file. usage: npm run art:png -- porta_industrial_folha
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { exportWebps } from "./webp.mjs";

const SVG = path.join(import.meta.dirname, "svg");
const SPRITES = path.join(import.meta.dirname, "sprites");

const allSvgs = () => fs.readdirSync(SVG, { recursive: true }).filter((file) => file.endsWith(".svg")).sort();
const answersTo = (file) => [path.basename(file, ".svg"), path.basename(path.dirname(file))];

async function exportPng(file) {
  const svg = path.join(SVG, file);
  const { width, height } = await sharp(svg).metadata();
  // Drawn at 4x and reduced, for softer edges than the library gives at 1x.
  const big = await sharp(svg, { density: 72 * 4 }).png().toBuffer();
  const small = await sharp(big).resize(width, height, { fit: "fill", kernel: "lanczos3" }).png().toBuffer();
  // The scene hangs a wall piece by the edges of its picture, so no margin is left.
  const picture = path.dirname(file) === "wall" ? sharp(small).trim() : sharp(small);
  const out = path.join(SPRITES, file.replace(/\.svg$/, ".png"));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await picture.png({ compressionLevel: 9 }).toFile(out);
}

/** Only what was asked for: a picture that no longer comes from its SVG must not be overwritten by accident. */
export async function exportPngs(names) {
  const files = allSvgs().filter((file) => answersTo(file).some((name) => names.includes(name)));
  await Promise.all(files.map(exportPng));
  console.log(`${files.length} PNG em art/sprites/`);
  if (files.length) await exportWebps(files.map((file) => path.basename(file, ".svg")));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await exportPngs(process.argv.slice(2));
