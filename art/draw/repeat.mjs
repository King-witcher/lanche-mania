// What repeats without a seam: 512x512 pictures of flat pieces, for the floors and the wallpapers.
export const SIZE = 512, INK = "#3b2414", LIGHT = "#ffffff";

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (from, to, amount) => `#${channels(from).map((v, i) => Math.round(v + (channels(to)[i] - v) * amount).toString(16).padStart(2, "0")).join("")}`;
/** Always the same "random" number, from 0 to 1, for the same seed: drawing again changes nothing. */
export const random = (seed) => { const x = Math.sin(seed * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
export const points = (poly) => poly.map((p) => p.map((v) => +v.toFixed(1)).join(",")).join(" ");
export const rect = (x, y, w, h = w) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const diamond = (cx, cy, r) => [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]];
export const grid = (n, draw) => Array.from({ length: n * n }, (_, i) => draw(i % n, Math.floor(i / n), i)).join("");

/** What crosses an edge shows up again on the opposite one: that is what hides the seam. */
export function wrapped(svg, poly, margin = 8) {
  const reaches = (axis, shift) => Math.max(...poly.map((p) => p[axis])) + shift > -margin && Math.min(...poly.map((p) => p[axis])) + shift < SIZE + margin;
  const shifts = [-SIZE, 0, SIZE];
  return shifts.flatMap((dx) => shifts.filter((dy) => reaches(0, dx) && reaches(1, dy)).map((dy) => (dx || dy ? `<g transform="translate(${dx} ${dy})">${svg}</g>` : svg))).join("");
}

/** A tile: flat color, a thread of light on the edges facing the top left and one of shade on the others, and grout. */
export function piece(poly, color, grout, seed, { gap = 5, edge = 5 } = {}) {
  const base = mix(color, random(seed) > 0.5 ? LIGHT : INK, random(seed + 0.3) * 0.045);
  const [cx, cy] = [0, 1].map((axis) => poly.reduce((sum, p) => sum + p[axis], 0) / poly.length);
  const next = (list, i) => list[(i + 1) % list.length];
  const radius = Math.min(...poly.map((p, i) => { const q = next(poly, i); return Math.abs((q[0] - p[0]) * (p[1] - cy) - (p[0] - cx) * (q[1] - p[1])) / Math.hypot(q[0] - p[0], q[1] - p[1]); }));
  const shrink = 1 - (gap + edge) / 2 / radius;
  const inner = poly.map(([x, y]) => [cx + (x - cx) * shrink, cy + (y - cy) * shrink]);
  const edges = inner.map((p, i) => {
    const q = next(inner, i), facing = (p[0] + q[0]) / 2 - cx + (p[1] + q[1]) / 2 - cy;
    if (Math.abs(facing) < 1) return "";
    return `<polyline points="${points([p, q])}" stroke="${facing < 0 ? mix(base, LIGHT, 0.32) : mix(base, INK, 0.2)}" stroke-width="${edge}" stroke-linecap="round"/>`;
  }).join("");
  return wrapped(`<polygon points="${points(poly)}" fill="${base}"/>${edges}<polygon points="${points(poly)}" fill="none" stroke="${grout}" stroke-width="${gap}" stroke-linejoin="round"/>`, poly);
}

const picture = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${body}</svg>`;

/** One drawing per pattern and color: { pattern: { draw, colors: { azul: [tones] } } } gives { pattern_azul: () => svg }. */
export const inEveryColor = (patterns) => Object.fromEntries(Object.entries(patterns).flatMap(([key, { draw, colors }]) => Object.entries(colors).map(([color, tones]) => [`${key}_${color}`, () => picture(draw(tones))])));
