// Shared strokes and ornaments of the wall pieces and doors. 1 SVG unit = 1 px of the picture.
export const INK = "#3c1c0a";
export const GOLD = { base: "#f7bb28", dark: "#dc9414", light: "#ffdf74" };
export const NAVY = { base: "#25345f", dark: "#1a2547", light: "#40528a" };
export const INDIA = { saffron: "#f28a1a", saffronDark: "#d96f12", magenta: "#c4185f", magentaDark: "#8f1148", indigo: "#2b3a86", indigoDark: "#1f2a66", yellow: "#f6bf3c", cream: "#fff0c4", teak: "#7a3322", teakDark: "#5d2216", teakLight: "#a04a30" };

const n = (v) => +v.toFixed(2);
export const polar = (cx, cy, r, deg) => [n(cx + r * Math.sin((deg * Math.PI) / 180)), n(cy - r * Math.cos((deg * Math.PI) / 180))];
export const poly = (points) => `M${points.map((p) => p.join(",")).join("L")}Z`;
export const shape = (d, fill, width = 0, more = "") => `<path d="${d}" fill="${fill}"${width ? ` stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"` : ""} ${more}/>`;
export const line = (d, color = INK, width = 3, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
export const disc = (cx, cy, r, fill, width = 0) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${r}" fill="${fill}"${width ? ` stroke="${INK}" stroke-width="${width}"` : ""}/>`;
export const box = (x, y, w, h, fill, width = 0, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${width ? ` stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"` : ""}/>`;
export const at = (x, y, inner, { scale = 1, flip = false, turn = 0 } = {}) => `<g transform="translate(${n(x)},${n(y)}) rotate(${turn}) scale(${flip ? -scale : scale},${scale})">${inner}</g>`;

let clips = 0;
/** Draws `inner` only inside the path `d`. */
export const inside = (d, inner) => { const id = `c${++clips}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };

/** A disc with `count` round petals along its edge. */
export function scallop(cx, cy, r, count, turn = 0) {
  const step = 360 / count, bump = n(r * Math.sin(Math.PI / count) * 1.08);
  const points = Array.from({ length: count }, (_, i) => polar(cx, cy, r, turn + i * step));
  return `M${points[0]}${[...points.slice(1), points[0]].map((p) => `A${bump},${bump} 0 0 1 ${p}`).join("")}Z`;
}
/** The magenta flower of the Indian line, `r` to the tip of its petals. */
export const flower = (x, y, r) => [
  shape(scallop(x, y, r * 0.86, 10), INDIA.yellow, Math.max(1.6, r * 0.12)),
  shape(scallop(x, y, r * 0.68, 10), INDIA.magenta), shape(scallop(x, y, r * 0.42, 8), INDIA.yellow),
  shape(scallop(x, y, r * 0.31, 8), INDIA.saffron), disc(x, y, n(r * 0.17), INDIA.cream, Math.max(1, r * 0.07)),
].join("");
export const marigold = (x, y, r) => [
  shape(scallop(x, y, r * 0.86, 11), INDIA.saffron, 3), shape(scallop(x, y, r * 0.6, 9, 12), INDIA.yellow),
  shape(scallop(x, y, r * 0.36, 7), INDIA.saffronDark), line(`M${polar(x, y, r * 0.8, -75)}A${r * 0.8},${r * 0.8} 0 0 1 ${polar(x, y, r * 0.8, -15)}`, "#ffc270", Math.max(1.6, r * 0.13)),
].join("");
const DROP = "M3,-15C2,-8 11,-5 11,5C11,12 6,16 0,16C-7,16 -11,11 -11,4C-11,-6 -4,-8 3,-15Z";
/** A paisley drop about 34 px tall at scale 1, its tip leaning right. */
export const paisley = (x, y, scale, options = {}) => at(x, y, [
  `<path d="${DROP}" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>`,
  `<path d="${DROP}" fill="${INDIA.indigo}" stroke="${INDIA.yellow}" stroke-width="5" stroke-linejoin="round"/>`,
  `<g transform="translate(0,4) scale(.52)"><path d="${DROP}" fill="${INDIA.yellow}"/></g><g transform="translate(0,5) scale(.3)"><path d="${DROP}" fill="${INDIA.magenta}"/></g>`,
].join(""), { scale, ...options });
/** A small brass nail. */
export const stud = (x, y, r = 4, tone = GOLD) => disc(x, y, r, tone.base, Math.max(1.6, r * 0.5)) + disc(x - r * 0.28, y - r * 0.3, n(r * 0.34), "#fff3c0");
/** A drop-shaped petal pointing up from (0,0). */
export const petal = (h, w, fill, width = 0) => shape(`M0,0C${-w},${-h * 0.35} ${-w * 0.7},${-h * 0.8} 0,${-h}C${w * 0.7},${-h * 0.8} ${w},${-h * 0.35} 0,0Z`, fill, width);
/** Three petals opening from one point. */
export const sprout = (x, y, h, fill, turn = 0, width = 0) => at(x, y, [-48, 48, 0].map((a) => at(0, 0, petal(a ? h * 0.8 : h, h * 0.3, fill, width), { turn: a })).join(""), { turn });
/** Tone-on-tone carving of five leaves on a stem, growing up and to the right from (0,0). */
export const carving = (x, y, scale, fill, options = {}) => at(x, y, [
  line("M0,0C2,-14 8,-24 20,-32", INK, 7), ...[[1, -8, 62, 17], [5, -17, -38, 17], [11, -24, 78, 16], [15, -29, -8, 16], [19, -31, 44, 18]].map(([px, py, turn, h]) => at(px, py, petal(h, 6, fill, 3), { turn })),
  line("M0,0C2,-14 8,-24 20,-32", fill, 2.6),
].join(""), { scale, ...options });
/** Art-deco fan standing on (x,y): the middle blade is the tallest. `lengths` from the middle to the sides. */
export function fan(x, y, lengths, hub, width) {
  const step = 180 / (lengths.length * 2 - 0.35), blade = (i, side) => {
    const a = i * step * side, [from, to] = [a - step / 2, a + step / 2], r = lengths[i], d = poly([polar(x, y, hub * 0.7, from), polar(x, y, r * 0.93, from), polar(x, y, r, a), polar(x, y, r * 0.93, to), polar(x, y, hub * 0.7, to)]);
    return shape(d, GOLD.base, width) + inside(d, shape(poly([polar(x, y, r * 0.72, from), polar(x, y, r, from), polar(x, y, r * 1.1, a), polar(x, y, r, to), polar(x, y, r * 0.88, to)]), GOLD.light)) + line(d, INK, width);
  };
  const half = `M${x - hub},${y}A${hub},${hub} 0 0 1 ${x + hub},${y}Z`;
  return [...lengths.map((_, i) => lengths.length - 1 - i).flatMap((i) => (i ? [blade(i, -1), blade(i, 1)] : [blade(0, 1)])), shape(half, GOLD.base), inside(half, shape(`M${x - hub},${y}A${hub},${hub} 0 0 1 ${x},${y - hub}L${x - hub * 0.3},${y}Z`, GOLD.light)), line(half, INK, width)].join("");
}

/** A whole drawing. `body` is a function: its clip ids start over, so the same drawing is always the same file. */
export function picture(width, height, body) {
  clips = 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body()}</svg>`;
}
