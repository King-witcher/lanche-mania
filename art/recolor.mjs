// Other colors of a picture that only exists as PNG: trades one hue and keeps the light, the shade and the outline.
// Works when that hue is far from the others of the picture (velvet and wood, for one).
// usage: node art/recolor.mjs <output folder> [cadeira_estofada_frente ...]
import path from "node:path";
import sharp from "sharp";

const SPRITES = path.join(import.meta.dirname, "../public/sprites");

/** OKLCH: `hue` in degrees, `chroma` multiplies how vivid it is, `lightness` adds to how light it is. `dye` is how vivid white becomes. */
const DEEP = { azul: { hue: 255, chroma: 0.7, lightness: 0.06 }, verde: { hue: 155, chroma: 0.62, lightness: 0.08 }, mostarda: { hue: 80, chroma: 0.8, lightness: 0.3 }, rosa: { hue: 0, chroma: 0.6, lightness: 0.27 } };
const PASTEL = { azul: { hue: 255, chroma: 1, lightness: 0 }, verde: { hue: 155, chroma: 1, lightness: 0 }, bege: { hue: 80, chroma: 1, lightness: 0 } };

/** What to trade: every hue up to `near` degrees from `hue`, fading out until `far`, except what is grayer than `gray`. */
const VELVET = { hue: 18, near: 16, far: 26, gray: 0.04 };
const WOOD = { hue: 58, near: 30, far: 45, gray: 0.035 };
const PAINT = { branco: { hue: 85, chroma: 0.16, lightness: 0.09 }, azul: { hue: 240, chroma: 0.55, lightness: -0.02 }, verde: { hue: 150, chroma: 0.55, lightness: -0.02 }, amarelo: { hue: 88, chroma: 1.15, lightness: 0.05 } };
const MARBLE = { siena: { hue: 72, chroma: 0.62, lightness: 0.33 }, preto: { hue: 60, chroma: 0.08, lightness: -0.06 }, verde: { hue: 165, chroma: 0.5, lightness: 0.03 }, azul: { hue: 262, chroma: 0.6, lightness: 0 } };
const DAMASK = { champanhe: { hue: 80, chroma: 0.5, lightness: 0.38 }, verde: { hue: 160, chroma: 0.42, lightness: 0.06 } };
/** What is almost white, instead of a hue. */
const WHITE = { white: true };
const PLASTIC = { salvia: { hue: 145, dye: 0.055, lightness: -0.17 }, mostarda: { hue: 83, dye: 0.125, lightness: -0.12 }, terracota: { hue: 42, dye: 0.11, lightness: -0.24 } };
/** `source`: the file to start from, when it is one of the colors itself, or one the game no longer has. */
const PICTURES = {
  cadeira_moderna_frente: { folder: "furniture", from: WHITE, to: PLASTIC },
  cadeira_moderna_costas: { folder: "furniture", from: WHITE, to: PLASTIC },
  cadeira_madeira_frente: { folder: "furniture", from: WOOD, to: PAINT },
  cadeira_madeira_costas: { folder: "furniture", from: WOOD, to: PAINT },
  mesa_quadrada: { folder: "furniture", from: WOOD, to: PAINT },
  cadeira_estofada_frente: { folder: "furniture", from: VELVET, to: DEEP },
  cadeira_estofada_costas: { folder: "furniture", from: VELVET, to: DEEP },
  parede_lambri: { folder: "surfaces", from: { ...VELVET, far: 28 }, to: DEEP },
  parede_listrada: { folder: "surfaces", from: { hue: 18, near: 40, far: 60, gray: 0.012 }, to: PASTEL },
  piso_marmore_xadrez: { folder: "surfaces", from: { hue: 15, near: 30, far: 42, gray: 0.02 }, to: MARBLE, source: path.join(SPRITES, "surfaces/piso_marmore_xadrez_vinho.png") },
  parede_palacio: { folder: "surfaces", from: { hue: 15, near: 18, far: 26, gray: 0.09 }, to: DAMASK, source: path.join(import.meta.dirname, "source/parede_palacio_vinho.png") },
};

const toLinear = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const toByte = (v) => Math.max(0, Math.min(255, Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255)));
function toOklab(rgb) {
  const [r, g, b] = rgb.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function toRgb(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(toByte);
}
const smoothstep = (from, to, v) => { const x = Math.max(0, Math.min(1, (v - from) / (to - from))); return x * x * (3 - 2 * x); };

async function recolor(file, from, to, out) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const turn = (to.hue * Math.PI) / 180;
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const [L, a, b] = toOklab([data[i], data[i + 1], data[i + 2]]);
    const chroma = Math.hypot(a, b), distance = Math.abs((((Math.atan2(b, a) * 180) / Math.PI - from.hue + 540) % 360) - 180);
    const share = from.white
      ? (1 - smoothstep(0.035, 0.06, chroma)) * smoothstep(0.5, 0.68, L)
      : (1 - smoothstep(from.near, from.far, distance)) * smoothstep(from.gray, from.gray + 0.03, chroma);
    if (!share) continue;
    const vivid = to.dye ?? chroma * to.chroma;
    const rgb = toRgb(L + to.lightness, vivid * Math.cos(turn), vivid * Math.sin(turn));
    for (let k = 0; k < 3; k++) data[i + k] = Math.round(data[i + k] * (1 - share) + rgb[k] * share);
  }
  await sharp(data, { raw: info }).png({ compressionLevel: 9 }).toFile(out);
}

const [folder, ...names] = process.argv.slice(2);
const unknown = names.filter((name) => !(name in PICTURES));
if (!folder || unknown.length) {
  console.error(`${unknown.length ? `Não existe: ${unknown.join(", ")}. ` : ""}Uso: node art/recolor.mjs <pasta de saída> [${Object.keys(PICTURES).join(" | ")}]`);
  process.exit(1);
}
for (const name of names.length ? names : Object.keys(PICTURES)) {
  const { folder: subfolder, from, to, source = path.join(SPRITES, subfolder, `${name}.png`) } = PICTURES[name];
  for (const [color, tone] of Object.entries(to)) await recolor(source, from, tone, path.join(folder, `${name}_${color}.png`));
}
