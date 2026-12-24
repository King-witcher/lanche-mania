/**
 * The game's icon in browser tabs and on phone home screens: the coffee cup of the menu on a
 * colored tile, put together from the game's own PNG.
 *   node art/app-icon.mjs
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(import.meta.dirname, "..");
const APP = path.join(ROOT, "src/app");
const TILE = "#e2703f";
const INK = "#3b2414";
const SIZE = 512;
const ICO_SIZES = [16, 32, 48];

const cup = await fs.readFile(path.join(ROOT, "public/sprites/dishes/cafe_coado.png"));

/** `corner`: 0 for the phone, which rounds the icon by itself. `cupSize`: share of the tile. */
async function icon({ corner, border, cupSize }) {
  const art = await sharp(cup)
    .resize({ width: Math.round(SIZE * cupSize), height: Math.round(SIZE * cupSize), fit: "inside" })
    .png()
    .toBuffer();
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}"><rect x="${border / 2}" y="${border / 2}" width="${SIZE - border}" height="${SIZE - border}" rx="${corner}" fill="${TILE}"${border ? ` stroke="${INK}" stroke-width="${border}"` : ""}/></svg>`;
  return sharp(Buffer.from(tile)).composite([{ input: art }]).png().toBuffer();
}

/** An .ico is a small index followed by the PNGs. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size, entry);
    header.writeUInt8(size, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

const resized = (image, size) => sharp(image).resize(size, size).png().toBuffer();

const tab = await icon({ corner: 112, border: 20, cupSize: 0.82 });
const phone = await icon({ corner: 0, border: 0, cupSize: 0.72 });
const small = await Promise.all(ICO_SIZES.map(async (size) => ({ size, png: await resized(tab, size) })));
await fs.writeFile(path.join(APP, "favicon.ico"), ico(small));
await fs.writeFile(path.join(APP, "icon.png"), await resized(tab, 192));
await fs.writeFile(path.join(APP, "apple-icon.png"), await resized(phone, 180));
console.log("src/app: favicon.ico, icon.png, apple-icon.png");
