// Walls: 512x512, 2 tiles wide and as tall as the wall, seamless left to right, with the skirting at the bottom.
// One entry per pattern and color; to add a color, add a line to its `colors`.
import { grid, INK, inEveryColor, LIGHT, mix, piece, random, rect, SIZE, wrapped } from "./repeat.mjs";

/** 10 of the 96 px of the wall, like the plain ones. */
const SKIRTING = Math.round((10 / 96) * SIZE), PAPER = SIZE - SKIRTING;
const block = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
const band = (y, h, color) => block(0, y, SIZE, h, color);
const skirting = (color) => band(PAPER, SKIRTING, color) + band(PAPER, 6, mix(color, INK, 0.35)) + band(PAPER + 6, 8, mix(color, LIGHT, 0.35));

function polkaDots([paper, dot, foot]) {
  const step = 64, row = PAPER / 8;
  const dots = grid(8, (x, y) => { const cx = x * step + (y % 2 ? step / 2 : 0), cy = (y + 0.5) * row; return wrapped(`<circle cx="${cx}" cy="${cy}" r="12" fill="${dot}"/>`, [[cx - 12, cy - 12], [cx + 12, cy + 12]]); });
  return band(0, PAPER, paper) + dots + skirting(foot);
}

/** A raised frame with its corners scooped in: light on the edges facing the top left, shade on the others. */
function molding(x, y, w, h, wall, { thick = 9, scoop = 0 } = {}) {
  const light = mix(wall, LIGHT, 0.6), dark = mix(wall, INK, 0.3);
  const frame = (inset, a, b) => {
    const [l, t, r, d] = [x + inset, y + inset, x + w - inset, y + h - inset], arc = (px, py) => (scoop ? `A${scoop},${scoop} 0 0 0 ${px},${py}` : "");
    const lit = `M${l + scoop},${d}${arc(l, d - scoop)}V${t + scoop}${arc(l + scoop, t)}H${r - scoop}`, shaded = `M${r - scoop},${t}${arc(r, t + scoop)}V${d - scoop}${arc(r - scoop, d)}H${l + scoop}`;
    return `<path d="${lit}" stroke="${a}"/><path d="${shaded}" stroke="${b}"/>`;
  };
  return `<g fill="none" stroke-width="${thick / 2}" stroke-linecap="square">${frame(0, light, dark)}${frame(thick / 2, dark, light)}</g>`;
}
/** French panels under a crown with teeth, one to a tile: what hangs on the wall falls in the middle of a frame. The wall and its woodwork are close in color. */
function boiserie([wall, trim]) {
  const rail = 318, field = mix(wall, LIGHT, 0.16), low = PAPER - rail - 56;
  const panel = (x, w) => block(x, 64, w, rail - 88, field) + molding(x, 64, w, rail - 88, wall) + molding(x + 19, 83, w - 38, rail - 126, wall, { thick: 5, scoop: 18 }) + block(x, rail + 36, w, low, field) + molding(x, rail + 36, w, low, wall);
  const strip = (y, h) => band(y, h, trim) + band(y, 4, mix(trim, LIGHT, 0.6)) + band(y + h - 5, 5, mix(trim, INK, 0.3));
  const teeth = Array.from({ length: 16 }, (_, i) => block(i * 32 + 7, 22, 18, 13, trim) + block(i * 32 + 21, 22, 4, 13, mix(trim, INK, 0.18))).join("");
  const crown = strip(0, 22) + band(22, 14, mix(trim, INK, 0.24)) + teeth + band(36, 6, trim) + band(42, 4, mix(wall, INK, 0.22));
  return band(0, PAPER, wall) + [0, 256].map((x) => panel(x + 24, 208)).join("") + crown + strip(rail, 20) + skirting(trim);
}

function subwayTiles([tile, accent, grout, foot]) {
  const rows = 9, h = PAPER / rows;
  const tiles = Array.from({ length: rows * 4 }, (_, i) => { const row = i >> 2, x = (i % 4) * 128 + (row % 2 ? 64 : 0); return piece(rect(x, row * h, 128, h), row === 2 ? accent : tile, grout, i, { gap: 5, edge: 5 }); }).join("");
  return tiles + skirting(foot);
}

/** Rainbows of the seventies, one row over the other, under a veil of the paper: at full strength they outshine the furniture. */
function arches([a, b, c, d, foot]) {
  const step = 128, rows = 9, h = PAPER / 7;
  const arch = (cx, cy) => wrapped([[64, a], [49, b], [34, c], [19, d]].map(([r, color]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"/>`).join(""), [[cx - 64, cy - 64], [cx + 64, cy + 64]]);
  const drawn = Array.from({ length: rows * 4 }, (_, i) => { const row = i >> 2; return arch((i % 4) * step + (row % 2 ? step / 2 : 0), +(row * h).toFixed(1)); }).join("");
  return band(0, PAPER, a) + drawn + `<rect width="${SIZE}" height="${PAPER}" fill="${a}" opacity=".28"/>` + skirting(foot);
}

function slats([wood, gap, foot]) {
  const step = 32, width = 25;
  const drawn = Array.from({ length: SIZE / step }, (_, i) => {
    const x = i * step + 3, tone = mix(wood, random(i + 3) > 0.5 ? LIGHT : INK, random(i + 0.4) * 0.12), y = Math.round(random(i + 0.8) * 330) + 20;
    return block(x, 0, width, PAPER, tone) + block(x, 0, 5, PAPER, mix(tone, LIGHT, 0.28)) + block(x + width - 5, 0, 5, PAPER, mix(tone, INK, 0.25)) + `<path d="M${x + 11},${y}q4,24 0,48t0,44" fill="none" stroke="${mix(tone, INK, 0.22)}" stroke-width="2.6" stroke-linecap="round"/>`;
  }).join("");
  return band(0, PAPER, gap) + drawn + skirting(foot);
}

/** Plain plaster over straight MDF boards, with a thin black line between them. */
function mdf([plaster, board, foot, finish]) {
  const top = 262, boards = [0, 1, 2, 3].map((i) => {
    const x = i * 128, tone = mix(board, random(i + 5) > 0.5 ? LIGHT : INK, random(i + 0.4) * 0.07), grain = mix(tone, INK, 0.13);
    const lines = [0, 1, 2].map((k) => { const lx = x + 26 + k * 36 + Math.round(random(i * 3 + k) * 10), y = top + 26 + Math.round(random(i * 5 + k) * 60); return `<path d="M${lx},${y}V${y + 60 + Math.round(random(i + k * 7) * 50)}" stroke="${grain}" stroke-width="3.5" stroke-linecap="round"/>`; }).join("");
    return block(x, top, 128, PAPER - top, tone) + lines + block(x, top, 4, PAPER - top, mix(tone, INK, 0.35));
  }).join("");
  return (finish === "cimento" ? cement(plaster, top) : band(0, top, plaster)) + boards + band(top - 8, 10, "#33353b") + band(PAPER, SKIRTING, foot) + band(PAPER, 6, mix(foot, INK, 0.3));
}

/** Burnt cement: broad, soft trowel marks, with no joints. */
function cement(tone, height) {
  const marks = Array.from({ length: 18 }, (_, i) => {
    const cx = +(random(i + 0.1) * SIZE).toFixed(1), cy = +(random(i + 0.5) * height).toFixed(1), rx = Math.round(80 + random(i + 0.7) * 90), ry = Math.round(24 + random(i + 0.9) * 34);
    return wrapped(`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${mix(tone, i % 2 ? LIGHT : INK, 0.14)}" transform="rotate(${Math.round(random(i + 0.2) * 60 - 30)} ${cx} ${cy})"/>`, [[cx - rx, cy], [cx + rx, cy]]);
  }).join("");
  const blur = `<filter id="trowel" filterUnits="userSpaceOnUse" x="-200" y="-200" width="912" height="912"><feGaussianBlur stdDeviation="16"/></filter>`;
  return `${blur}<clipPath id="plaster"><rect width="${SIZE}" height="${height}"/></clipPath><g clip-path="url(#plaster)">${band(0, height, tone)}<g filter="url(#trowel)" opacity=".75">${marks}</g></g>`;
}

/** A leaf with a lighter half, its tip at the end of `length`. */
const leaf = (x, y, length, width, turn, tone) =>
  `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)})"><path d="M0,0Q${width},${-length / 2} 0,${-length}Q${-width},${-length / 2} 0,0" fill="${tone}"/><path d="M0,0Q${-width},${-length / 2} 0,${-length}Z" fill="${mix(tone, LIGHT, 0.14)}"/></g>`;

/** A few small sprigs, far apart and close in color to the paper, over a wooden wainscot. */
function sprigs([paper, green, wood, foot]) {
  const top = 330, step = 128, row = top / 3;
  const sprig = (cx, cy, tilt) => {
    const leaves = [[0, -20, 0], [0, -4, -58], [0, -4, 58], [0, 12, -62], [0, 12, 62]].map(([x, y, turn]) => leaf(x, y, 22, 9, turn, green)).join("");
    return wrapped(`<g transform="translate(${cx} ${cy}) rotate(${tilt})"><path d="M0,26V-20" stroke="${mix(green, INK, 0.15)}" stroke-width="3.5" stroke-linecap="round"/>${leaves}</g>`, [[cx - 34, cy - 44], [cx + 34, cy + 28]]);
  };
  const drawn = Array.from({ length: 12 }, (_, i) => { const y = i >> 2; return sprig((i % 4) * step + (y % 2 ? step / 2 : 0) + 32, +((y + 0.55) * row).toFixed(1), i % 2 ? 14 : -14); }).join("");
  return band(0, top, paper) + drawn + wainscot(top, wood) + skirting(foot);
}

/** Upright boards under a rail, from `top` down to the skirting. */
function wainscot(top, wood) {
  const boards = Array.from({ length: 8 }, (_, i) => { const tone = mix(wood, random(i + 3) > 0.5 ? LIGHT : INK, random(i + 0.4) * 0.08); return block(i * 64, top, 64, PAPER - top, tone) + block(i * 64, top, 4, PAPER - top, mix(tone, INK, 0.3)) + block(i * 64 + 4, top, 4, PAPER - top, mix(tone, LIGHT, 0.3)); }).join("");
  return boards + band(top - 6, 20, mix(wood, LIGHT, 0.12)) + band(top - 6, 5, mix(wood, LIGHT, 0.45)) + band(top + 14, 5, mix(wood, INK, 0.35));
}

/** A hedge of small leaves in layers, from the dark back to the light front, over the wainscot. */
function greenWall([dark, wood, foot, ...greens]) {
  const top = 330, layers = greens.map((green, layer) => {
    const across = 15, down = 11, cell = SIZE / across;
    return Array.from({ length: across * down }, (_, i) => {
      const seed = i + layer * 400, x = ((i % across) + random(seed)) * cell, y = (Math.floor(i / across) + random(seed + 0.3)) * (top / down) + 14;
      if (layer && random(seed + 0.8) < 0.18 * layer) return "";
      const size = 30 + random(seed + 0.6) * 12, turn = random(seed + 0.45) * 220 - 110;
      return wrapped(leaf(x, y, size, size * 0.42, turn, mix(green, INK, random(seed + 0.9) * 0.08)), [[x - size, y - size], [x + size, y + size]]);
    }).join("");
  }).join("");
  return band(0, top, dark) + layers + wainscot(top, wood) + skirting(foot);
}

/** An ipe blossom: five round petals, a deeper throat. */
function blossom(x, y, size, turn, tone) {
  const petals = Array.from({ length: 5 }, (_, i) => { const a = ((turn + i * 72) * Math.PI) / 180; return `<circle cx="${(Math.cos(a) * size * 0.52).toFixed(1)}" cy="${(Math.sin(a) * size * 0.52).toFixed(1)}" r="${(size * 0.46).toFixed(1)}"/>`; }).join("");
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g fill="${mix(tone, INK, 0.2)}" transform="translate(0 2.5)">${petals}</g><g fill="${tone}">${petals}</g><circle r="${(size * 0.26).toFixed(1)}" fill="${mix(tone, "#b5651d", 0.5)}"/></g>`;
}

/** The crown of an ipe in bloom: crowded with small flowers at the top, then a few falling petals, over the wainscot. */
function ipeCrown([sky, green, wood, foot, ...blooms]) {
  const top = 330, crown = 215, across = 11, down = 10, cell = SIZE / across, row = top / down;
  // How low the crown hangs at each x: soft waves that meet at the seam.
  const hem = (x) => crown + 26 * Math.sin((x / SIZE) * Math.PI * 4 + 0.6) + 14 * Math.sin((x / SIZE) * Math.PI * 10);
  const place = (seed, draw) => Array.from({ length: across * down }, (_, i) => {
    const s = i + seed, x = ((i % across) + random(s)) * cell, y = (Math.floor(i / across) + random(s + 0.3)) * row - 4;
    return draw(x, y, s, y / hem(x));
  }).join("");
  const leaves = place(0, (x, y, s, depth) => { const size = 26 + random(s + 0.6) * 10; return depth > 1.02 ? "" : wrapped(leaf(x, y, size, size * 0.42, random(s + 0.45) * 260 - 130, mix(green, random(s + 0.7) > 0.5 ? LIGHT : INK, random(s + 0.9) * 0.16)), [[x - size, y - size], [x + size, y + size]]); });
  const flowers = blooms.map((tone, layer) => place(500 + layer * 400, (x, y, s, depth) => {
    if (depth > 1 || random(s + 0.8) < 0.12 + depth * 0.45) return "";
    const size = 14 + random(s + 0.6) * 3;
    return wrapped(blossom(x, y, size, random(s + 0.45) * 72, tone), [[x - size, y - size], [x + size, y + size]]);
  })).join("");
  const petals = Array.from({ length: 9 }, (_, i) => { const x = (i + random(i + 0.2)) * (SIZE / 9), y = crown + 34 + random(i + 0.6) * (top - crown - 60); return wrapped(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.5" ry="4" fill="${blooms[i % blooms.length]}" transform="rotate(${Math.round(random(i + 0.9) * 180)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`, [[x - 7, y - 7], [x + 7, y + 7]]); }).join("");
  return `<clipPath id="wall"><rect width="${SIZE}" height="${top}"/></clipPath><g clip-path="url(#wall)">${band(0, top, sky)}${leaves}${flowers}${petals}</g>${wainscot(top, wood)}${skirting(foot)}`;
}

export const PATTERNS = {
  parede_mdf: { name: "Parede com MDF", draw: mdf, colors: { branco: ["#f1eee7", "#d3a877", "#e4dfd5"], cinza: ["#c4c2be", "#d3a877", "#b3b0ab"], grafite: ["#6a6b70", "#c49a69", "#4a4b50"], cimento: ["#aeaca8", "#d3a877", "#96938f", "cimento"] } },
  parede_raminhos: { name: "Papel de raminhos", draw: sprigs, colors: { creme: ["#f7efdc", "#b9c4a0", "#d9a867", "#c08d4e"], branco: ["#f8f7f2", "#b4c1a0", "#d9a867", "#c08d4e"] } },
  parede_jardim_vertical: { name: "Jardim vertical", draw: greenWall, colors: { madeira: ["#2b5f3b", "#c08a55", "#8a5830", "#3a7a4a", "#4f9058", "#6fa766", "#93bd7c"], branco: ["#2b5f3b", "#f1ece0", "#ddd5c4", "#3a7a4a", "#4f9058", "#6fa766", "#93bd7c"] } },
  parede_ipes: { name: "Ipês em flor", draw: ipeCrown, colors: { amarelo: ["#cfe3dc", "#5d9159", "#f1ece0", "#ddd5c4", "#eab61f", "#f4cb3c", "#fbe07a"] } },
  parede_poa: { name: "Papel de bolinhas", draw: polkaDots, colors: { verde: ["#f6eed8", "#9db58a", "#fbf6e8"], azul: ["#eef3f3", "#8fb4cf", "#fbfaf4"], coral: ["#fbeee2", "#e79a86", "#fdf7ee"] } },
  parede_boiserie: { name: "Parede com molduras", draw: boiserie, colors: { offwhite: ["#eee9db", "#faf7ee"], marfim: ["#ead9b4", "#f7ecd2"], salvia: ["#9dab90", "#ede6d2"], azul: ["#8398aa", "#ece8dc"], grafite: ["#545a63", "#d6cfc0"] } },
  parede_metro: { name: "Azulejo de metrô", draw: subwayTiles, colors: { branco: ["#f2f0e9", "#454a57", "#a9a6a0", "#3f424b"], verde: ["#3f7f68", "#f0ead8", "#c5c9b4", "#2f4f45"], preto: ["#474b56", "#d9a441", "#7d808a", "#2b2e36"] } },
  parede_arcos: { name: "Arcos anos 70", draw: arches, colors: { laranja: ["#f3dfb8", "#dd8a45", "#b5523c", "#f0b858", "#8a5230"], turquesa: ["#f4ecd6", "#5fbab0", "#2f7f80", "#efb36a", "#3d6f70"], oliva: ["#f1e6c6", "#a3a65a", "#6b7440", "#d9914f", "#5f5a34"] } },
  parede_ripada: { name: "Painel ripado", draw: slats, colors: { natural: ["#c98f55", "#5a3823", "#8a5830"], nogueira: ["#86553a", "#38221a", "#573425"], preto: ["#4b4d55", "#1f2025", "#2f3138"] } },
};

export const WALLPAPERS = inEveryColor(PATTERNS);
