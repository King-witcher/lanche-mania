// Level 3 of the stoves: the approved art of level 2, untouched, with the oven lit and something
// useful standing behind the burners, in the same materials. Nothing of level 2 is drawn again.
import fs from "node:fs";
import path from "node:path";
import { disc, GOLD, INK, inside, line, picture, shape, stud } from "./ornaments.mjs";

const SPRITES = path.join(import.meta.dirname, "../../public/sprites/furniture");
const W = 384, EDGE = 6;
const n = (v) => +v.toFixed(1);
const quad = (...p) => `M${p.map((q) => q.map(n).join(",")).join("L")}Z`;
const rect = (x, y, w, h) => quad([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
const glow = (id, cx, cy, rx, ry, stops) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${n(cx)},${n(cy)}) scale(${n(rx)},${n(ry)})">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</radialGradient>`;

/**
 * The space over the back edge of a stove. x runs along the edge (0 to about 187), y is
 * negative going up, and t is how far a thing comes forward from the edge.
 */
function space({ slope, back: [ax, ay] }, up) {
  const pt = (x, y, t) => [ax + x - t, ay + up + (x + t) * slope + y];
  return {
    pt,
    plane: (t, inner) => `<g transform="matrix(1,${slope},0,1,${ax - t},${n(ay + up + t * slope)})">${inner}</g>`,
    /** A box: its front, the end on the right and its top. */
    block: ([x0, x1], [y0, y1], [t0, t1], { front, end, top }) =>
      shape(quad(pt(x0, y0, t1), pt(x1, y0, t1), pt(x1, y1, t1), pt(x0, y1, t1)), front, EDGE) +
      shape(quad(pt(x1, y0, t1), pt(x1, y0, t0), pt(x1, y1, t0), pt(x1, y1, t1)), end, EDGE) +
      shape(quad(pt(x0, y1, t1), pt(x1, y1, t1), pt(x1, y1, t0), pt(x0, y1, t0)), top, EDGE),
  };
}

/** Warm light behind the glass, with a loaf on the rack. It fades before the rim, so any shape of door keeps its own. */
function litOven({ slope, oven: [x0, x1, v0, v1] }, up) {
  const cx = (x0 + x1) / 2, w = x1 - x0, h = v1 - v0, glass = rect(x0 + 6, v0 + 5, w - 12, h - 10), rack = v1 - h * 0.24, r = Math.min(w * 0.27, h * 0.62);
  const loaf = `M${n(cx - r)},${n(rack)}C${n(cx - r * 1.15)},${n(rack - r * 0.95)} ${n(cx + r * 1.15)},${n(rack - r * 0.95)} ${n(cx + r)},${n(rack)}Z`;
  return `<g transform="matrix(1,${slope},0,1,0,${up})">${glow("oven", cx, v1 - h * 0.35, w * 0.52, h * 0.78, [[0, "#ffd65a"], [0.45, "#ff9a2e"], [0.8, "#d9541e", 0.75], [1, "#d9541e", 0]])}${inside(glass,
    shape(glass, "url(#oven)") + line(`M${x0},${n(rack)}L${x1},${n(rack)}`, "#7a3a1c", 4) + shape(loaf, "#c9792f", 4) + [-0.38, 0.02, 0.42].map((k) => line(`M${n(cx + r * k - 4)},${n(rack - r * 0.46)}l8,${n(r * 0.16)}`, "#f4c987", 4)).join("") +
    [[0.12, 0.6, 0.24, 0.16], [0.24, 0.66, 0.36, 0.22]].map(([a, b, c, d]) => line(`M${n(x0 + w * a)},${n(v0 + h * b)}L${n(x0 + w * c)},${n(v0 + h * d)}`, "#ffffff", 6, 'opacity=".5"')).join(""))}</g>`;
}

/** Light from under the shelf, on whatever the wall is made of. */
const lamp = (tall) => glow("lamp", 92, -tall + 30, 80, 40, [[0, "#ffe9a0", 0.8], [1, "#ffd45e", 0]]) + shape(rect(0, -tall, 187, tall), "url(#lamp)");

/** A back wall with a deep shelf on top, held by a bracket; `things` stand on the shelf. */
function shelfTop(look, up) {
  const { block, plane, pt } = space(look, up), { tall, wall, board, things = () => "", rail } = look.top, x = [7, 178], S = 40, T = 9;
  const [front, back] = [pt(x[1], -tall + 4, S - 6), pt(x[1], -tall + 34, T)], bracket = `M${front.map(n)}Q${pt(x[1], -tall + 10, T + 4).map(n)} ${back.map(n)}`;
  return [
    block(x, [0, -tall], [0, T], wall),
    plane(T, inside(rect(x[0] + 3, -tall, x[1] - x[0] - 6, tall - 1), (wall.art ?? "") + lamp(tall))),
    line(bracket, INK, 13) + line(bracket, board.end, 5),
    block(x, [-tall + 4, -tall - 8], [0, S], board),
    rail ? plane(S, rail(tall)) : "",
    things((px, t = S / 2) => pt(px, -tall - 8, t)),
  ].join("");
}

// Things for the shelf, standing on (0,0).
const put = ([x, y], inner, scale = 1) => `<g transform="translate(${n(x)},${n(y)}) scale(${scale})">${inner}</g>`;
const shine = (d, width = 4) => line(d, "#ffffff", width, 'opacity=".55"');
const cloche = () => shape("M-31,-3A31,9 0 0 0 31,-3L31,-7L-31,-7Z", GOLD.dark, 5) + shape("M-25,-7C-26,-40 26,-40 25,-7A25,7 0 0 1 -25,-7Z", GOLD.base, 5) + shine("M-15,-14C-15,-22 -11,-26 -6,-28", 5) + disc(0, -36, 5, GOLD.light, 4);
const kettle = (body, dark, trim) => line("M-15,-30C-14,-56 14,-56 15,-30", INK, 11) + line("M-15,-30C-14,-56 14,-56 15,-30", trim, 4) + shape("M18,-12C28,-14 28,-26 37,-29L31,-34C22,-31 22,-24 16,-22Z", body, 5) + shape("M-24,-4C-28,-34 28,-34 24,-4A24,7 0 0 1 -24,-4Z", body, 5) + shape("M-23,-6A24,7 0 0 0 23,-6L22,-12A24,7 0 0 1 -22,-12Z", dark) + shine("M-14,-14C-14,-20 -11,-23 -7,-24", 5) + disc(0, -29, 4.5, trim, 4);
const pot = (body, dark, r = 24, h = 24) => line(`M${-r - 8},${-h + 7}L${r + 8},${-h + 7}`, INK, 11) + line(`M${-r - 7},${-h + 7}L${r + 7},${-h + 7}`, dark, 4) + shape(`M${-r},${-h}L${-r},-4A${r},7 0 0 0 ${r},-4L${r},${-h}Z`, body, 5) + shape(`M${r * 0.35},${-h}L${r * 0.35},2A${r},7 0 0 0 ${r - 2},-4L${r - 2},${-h}Z`, dark) + `<ellipse cx="0" cy="${-h}" rx="${r}" ry="7" fill="${body}" stroke="${INK}" stroke-width="5"/>` + disc(0, -h - 7, 4.5, dark, 4) + shine(`M${-r + 8},${-h + 12}L${-r + 8},-7`, 5);
const jar = (fill, h = 26) => shape(`M-10,${-h}L-10,-3A10,4 0 0 0 10,-3L10,${-h}Z`, fill, 5) + shape(`M-11,${-h - 7}L-11,${-h}A11,4 0 0 0 11,${-h}L11,${-h - 7}A11,4 0 0 0 -11,${-h - 7}Z`, "#fff0cf", 4.5) + shine(`M-4,${-h + 8}L-4,-7`, 3.5);

const vein = (d) => line(d, "#c9c0ca", 4);
const tiles = (color, tall) => [-tall / 3, (-tall * 2) / 3].map((y) => line(`M0,${n(y)}L187,${n(y)}`, color, 3)).join("") + [0, 1, 2].flatMap((row) => [0, 1, 2, 3, 4].map((i) => line(`M${i * 42 + (row % 2) * 21 + 8},${n((-tall / 3) * row)}l0,${n(-tall / 3)}`, color, 3))).join("");

const LOOKS = {
  simples: { slope: 0.56, back: [192, 4], top: { tall: 84,
    wall: { front: "#fff0cf", end: "#d9c290", top: "#fffaf0", art: tiles("#e4d0a2", 84) }, board: { front: "#dba468", end: "#b97a50", top: "#efc58c" },
    things: (on) => put(on(34), jar("#e4572e"), 1.15) + put(on(66), jar("#f6bf3c"), 1.15) + put(on(98), jar("#7fa07a"), 1.15) + put(on(146), kettle("#a9b8d6", "#8493b6", "#ff8a2b"), 1.12) } },
  industrial: { slope: 0.618, back: [192, 2], top: { tall: 88,
    wall: { front: "#aab2bc", end: "#747c87", top: "#dfe3e8", art: shape(quad([20, 0], [70, -88], [104, -88], [54, 0]), "#ffffff", 0, 'opacity=".3"') }, board: { front: "#8b939e", end: "#5b626c", top: "#c9ced6" },
    rail: (tall) => line(`M20,${-tall + 13}L166,${-tall + 13}`, INK, 10) + line(`M20,${-tall + 13}L166,${-tall + 13}`, "#d98a4a", 4),
    things: (on) => put(on(52), pot("#c9ced6", "#98a0ab", 25, 34), 1.15) + put(on(130), pot("#d98a4a", "#b0642c", 27, 22), 1.15) } },
  esmaltado: { slope: 0.624, back: [193, 2], top: { tall: 88,
    wall: { front: "#1d6b4b", end: "#0d3a28", top: "#f7c662", art: line(rect(20, -62, 144, 50), "#f0b64a", 5) }, board: { front: "#f0b64a", end: "#c98a2c", top: "#f9d488" },
    things: (on) => put(on(52), kettle("#d9824a", "#b05e2c", "#f7c662"), 1.25) + put(on(130), pot("#d9824a", "#b05e2c", 26, 24), 1.15) } },
  gala: { slope: 0.622, back: [191, 2], top: { tall: 88,
    wall: { front: "#eee6ea", end: "#c9c0ca", top: GOLD.light, art: vein("M10,-70C40,-60 52,-40 84,-44S130,-20 180,-26") + vein("M84,-44C92,-60 110,-64 122,-84") + vein("M30,-14C44,-24 60,-20 74,-30") + shape(rect(0, -13, 187, 13), GOLD.base, 5) }, board: { front: GOLD.base, end: GOLD.dark, top: "#f6eff2" },
    things: (on) => put(on(54), cloche(), 1.3) + put(on(136), cloche(), 1) } },
};

/** Thick backs go from behind the edge (B) to just over it (D), to leave the burners free. */
const B = -15, D = 8, DEPTHS = Array.from({ length: 13 }, (_, i) => B + ((D - B) * i) / 12);
/** Their end on the right, drawn before the stove so that it goes down behind it. */
const behind = (look, up, x, h, fill) => { const { pt } = space(look, up); return shape(quad(pt(x, 34, D), pt(x, 34, B), pt(x, -h, B), pt(x, -h, D)), fill, EDGE); };

const RETRO = { x: 168, h: 46, fill: "#a9b2c4" }, CLAY = { x: 170, h: 50, fill: "#7a2c20" };

/** The console of the retro stove: a deep back with round shoulders, as its body, and a lit dial. */
function retroTop(look, up) {
  const { plane, pt } = space(look, up), x0 = 14, x1 = RETRO.x, tall = 88, r = 34;
  const face = `M${x0},0L${x0},${-tall + r}Q${x0},${-tall} ${x0 + r},${-tall}L${x1 - r},${-tall}Q${x1},${-tall} ${x1},${-tall + r}L${x1},0Z`;
  const dial = "M34,-24L34,-44Q34,-62 52,-62L132,-62Q150,-62 150,-44L150,-24Z";
  return DEPTHS.map((t) => plane(t, line(face, INK, EDGE))).join("") + DEPTHS.map((t) => plane(t, shape(face, "#cfd6e2"))).join("") +
    shape(quad(pt(x1, 0, D), pt(x1, 12, B), pt(x1, -tall + r + 8, B), pt(x1, -tall + r + 8, D)), RETRO.fill) +
    plane(D, shape(face, "#62cbbf", EDGE) + inside(face, shape(rect(0, -14, 187, 14), "#d32f3f", 5) + shape(quad([x0, 0], [x0, -90], [70, -90], [30, 0]), "#ffffff", 0, 'opacity=".18"')) + line(face, INK, EDGE) +
      line(dial, INK, 15) + line(dial, "#cfd6e2", 6) + shape(dial, "#fff0cf") + glow("dial", 92, -42, 62, 34, [[0, "#ffd45e", 0.95], [1, "#ffd45e", 0]]) + shape(dial, "url(#dial)") + line(dial, INK, 3) +
      disc(92, -43, 15, "#fffaf0", 4.5) + line("M92,-43L92,-52", INK, 4) + line("M92,-43L99,-40", INK, 4) + [56, 128].map((x) => disc(x, -41, 7, "#d32f3f", 4)).join(""));
}

/** The tandoor gets a carved back of the same clay, with a niche for the brass pots, and skewers in the fire. */
function tandoorTop(look, up) {
  const { plane, pt } = space(look, up), tall = 100;
  const arch = (x, w, h) => { const m = x + w / 2; return `M${x},0L${x},${n(-h * 0.5)}Q${x},${n(-h * 0.76)} ${n(x + w * 0.24)},${n(-h * 0.8)}Q${n(x + w * 0.4)},${n(-h * 0.85)} ${m},${-h}Q${n(x + w * 0.6)},${n(-h * 0.85)} ${n(x + w * 0.76)},${n(-h * 0.8)}Q${x + w},${n(-h * 0.76)} ${x + w},${n(-h * 0.5)}L${x + w},0Z`; };
  const face = arch(8, CLAY.x - 8, tall), niche = arch(44, 96, 66);
  const skewer = (x, y, lean, bits) => `<g transform="translate(${x},${y + up}) rotate(${lean})">${line("M0,0L0,-104", INK, 8)}${line("M0,0L0,-104", "#dfe3e8", 3)}${disc(0, -108, 6, GOLD.base, 4)}${bits.map((fill, i) => shape(`M-10,${-34 - i * 17}q10,-6 20,0l0,-11q-10,-6 -20,0Z`, fill, 4)).join("")}</g>`;
  return DEPTHS.map((t) => plane(t, line(face, INK, EDGE))).join("") + DEPTHS.map((t) => plane(t, shape(face, "#e07a50"))).join("") +
    shape(quad(pt(CLAY.x, 0, D), pt(CLAY.x, 12, B), pt(CLAY.x, -tall * 0.5, B), pt(CLAY.x, -tall * 0.5, D)), CLAY.fill) +
    plane(D, shape(face, "#c55a3a", EDGE) + line(niche, INK, 21) + line(niche, "#f6bf3c", 12) + shape(niche, "#5d2216") + inside(niche, glow("niche", 92, -16, 58, 52, [[0, "#ff9a2e", 0.9], [1, "#ff9a2e", 0]]) + shape(niche, "url(#niche)")) + line(niche, INK, 4) + [[24, -20], [24, -44], [160, -20], [160, -44], [92, -84]].map(([x, y]) => stud(x, y, 5)).join("")) +
    put(pt(74, 0, D - 6), pot(GOLD.base, GOLD.dark, 17, 20)) + put(pt(110, 0, D - 6), pot("#d9824a", "#b05e2c", 14, 15)) +
    skewer(150, 116, -14, ["#c4185f", "#f6bf3c", "#5f8f3e"]) + skewer(178, 122, -5, ["#f28a1a", "#5f8f3e", "#f28a1a"]);
}

const TOPS = { ...Object.fromEntries(Object.entries(LOOKS).map(([key, look]) => [key, { look, draw: shelfTop, up: 132 }])),
  retro: { look: { slope: 0.618, back: [192, 0] }, draw: retroTop, end: RETRO, up: 98 },
  tandoor: { look: { slope: 0.572, back: [190, 4] }, draw: tandoorTop, end: CLAY, up: 112 } };
/** The free glass of each oven door in level 2, under its handle: x from, x to, and top and bottom without the slope. */
const OVENS = { simples: [28, 167, 198, 265], industrial: [24, 167, 200, 277], retro: [43, 147, 237, 292], esmaltado: [38, 160, 219, 281], gala: [36, 154, 220, 284] };

function top(key) {
  const { look, draw, end, up } = TOPS[key], base = fs.readFileSync(path.join(SPRITES, `fogao_${key}_2.png`)), height = base.readUInt32BE(20);
  return picture(W, height + up, () => `${end ? behind(look, up, end.x, end.h, end.fill) : ""}<image x="0" y="${up}" width="${W}" height="${height}" href="data:image/png;base64,${base.toString("base64")}"/>${OVENS[key] ? litOven({ ...look, oven: OVENS[key] }, up) : ""}${draw(look, up)}`);
}

export const TOP_STOVES = Object.fromEntries(Object.keys(TOPS).map((key) => [`fogao_${key}_3`, () => top(key)]));
