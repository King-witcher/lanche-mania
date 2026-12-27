// art/sprites/<folder>/<name>.png → public/sprites/<folder>/<name>.webp, the only one the game loads: about 5 times lighter.
// Without names, whatever is missing or older than its PNG. usage: npm run art:webp -- [cadeira_madeira_frente | <person's key> ...]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const MASTERS = path.join(import.meta.dirname, "sprites");
const PUBLIC = path.join(import.meta.dirname, "../public/sprites");
/** Flat colors with a dark outline show the losses of a lower quality around the lines. */
const OPTIONS = { quality: 88, alphaQuality: 100, smartSubsample: true, effort: 6 };
const AT_ONCE = 8;

const allMasters = () => fs.readdirSync(MASTERS, { recursive: true }).filter((file) => file.endsWith(".png")).sort();
const answersTo = (file) => [path.basename(file, ".png"), path.basename(path.dirname(file))];
const webpOf = (file) => path.join(PUBLIC, file.replace(/\.png$/, ".webp"));

function isOutdated(file) {
  const out = webpOf(file);
  return !fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(path.join(MASTERS, file)).mtimeMs;
}

async function convert(file) {
  fs.mkdirSync(path.dirname(webpOf(file)), { recursive: true });
  await sharp(path.join(MASTERS, file)).webp(OPTIONS).toFile(webpOf(file));
}

export async function exportWebps(names = []) {
  const files = allMasters().filter(names.length ? (file) => answersTo(file).some((name) => names.includes(name)) : isOutdated);
  const queue = [...files];
  const work = async () => {
    for (let file = queue.shift(); file; file = queue.shift()) await convert(file);
  };
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  console.log(`${files.length} WebP em public/sprites/`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await exportWebps(process.argv.slice(2));
