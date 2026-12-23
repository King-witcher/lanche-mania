// Levels 1 and 2 of the stoves that the Codex has not drawn yet, in isometric. Level 3 is in stoves-top.mjs.
import { disc, GOLD, INK, inside, line, picture, shape } from "./ornaments.mjs";

const K = 0.56, W = 384, W5 = 6; // slope of the sprites in the game, and their outline
const IRON = { base: "#544750", dark: "#3a3038", light: "#7a6a74" };
const quad = (...p) => `M${p.map((q) => q.join(",")).join("L")}Z`;
const poly4 = (x, y, w, h) => quad([x, y], [x + w, y], [x + w, y + h], [x, y + h]);

/** Everything about the box; `h` is the height of the body. */
function frame(h) {
  const A = [192, 4], L = [5, A[1] + 187 * K], R = [379, L[1]], F = [192, L[1] + 187 * K];
  return { A, L, R, F, h, height: Math.ceil(F[1] + h + 24),
    left: (inner) => `<g transform="matrix(1,${K},0,1,${L[0]},${L[1]})">${inner}</g>`,
    right: (inner) => `<g transform="matrix(1,${-K},0,1,${F[0]},${F[1]})">${inner}</g>` };
}
const feet = ({ L, R, F, h }, fill) => [[L[0] + 10, L[1] + h], [R[0] - 44, R[1] + h], [F[0] - 25, F[1] + h - 14]].map(([x, y], i) => shape(`M${x},${y}L${x + (i === 2 ? 50 : 34)},${y}L${x + (i === 2 ? 50 : 34)},${y + 28}Q${x + (i === 2 ? 25 : 17)},${y + 42} ${x},${y + 28}Z`, fill, W5)).join("");

/** An iron burner, about 88 px wide. */
function burner(x, y, { s = 1, core = "#f28a1a" } = {}) {
  const ring = (rx, ry, dy, fill, w) => `<ellipse cx="0" cy="${dy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
  const arm = (a, b) => line(`M${a}L${b}`, INK, 17) + line(`M${a}L${b}`, IRON.base, 9);
  return `<g transform="translate(${x},${y}) scale(${s})">${ring(45, 28, 5, IRON.dark, 5)}${ring(45, 28, 0, IRON.base, 5)}${ring(31, 18, 1, "#2a1a14", 4)}${ring(20, 12, 4, core, 4)}${ring(12, 7, -2, IRON.light, 3)}${arm("-36,-22", "-18,-10")}${arm("36,-22", "18,-10")}${arm("-36,20", "-19,10")}${arm("36,20", "19,10")}</g>`;
}
/** A flat electric plate, as in the simple stove of the game. */
const plate = (x, y, { s = 1 } = {}) => `<g transform="translate(${x},${y}) scale(${s})">${shape("M-54,0L-54,10A54,27 0 0 0 54,10L54,0Z", IRON.dark, 6)}<ellipse rx="54" ry="27" fill="${IRON.base}" stroke="${INK}" stroke-width="6"/></g>`;
/** Round grille of the retro stove. */
const grille = (x, y, { s = 1 } = {}) => { const e = "M-46,0A46,28 0 1 1 46,0A46,28 0 1 1 -46,0Z"; return `<g transform="translate(${x},${y}) scale(${s})">${shape(e, "#2a1a14", 6)}${inside(e, [-14, 0, 14].map((v) => line(`M-46,${v}L46,${v}`, IRON.light, 5)).join("") + line("M0,-30L0,30", IRON.light, 5))}${line(e, INK, 6)}</g>`; };

const spots = (f, n) => { const [x, y] = [f.A[0], (f.A[1] + f.F[1]) / 2]; return n === 2 ? [[x - 66, y - 2], [x + 66, y - 2]] : [[x, y - 54], [x - 84, y - 2], [x + 84, y - 2], [x, y + 50]]; };

const knobs = (n, y, fill) => Array.from({ length: n }, (_, i) => { const x = n === 2 ? 52 + i * 66 : 30 + i * 40; return `<g transform="translate(${x},${y}) skewY(${-Math.atan(K) * 57.3 * 0.6})">${disc(0, 0, n === 2 ? 16 : 14, fill, 5)}${line("M0,-11L0,-1", INK, 4)}</g>`; }).join("");
const handle = (y, fill, wide) => line(`M${wide ? 24 : 44},${y}L${wide ? 160 : 140},${y}`, INK, 21) + line(`M${wide ? 24 : 44},${y}L${wide ? 160 : 140},${y}`, fill, 11) + line(`M${wide ? 24 : 44},${y - 3}L${wide ? 158 : 138},${y - 3}`, "#ffffff", 3, 'opacity=".45"');
function door(y, h, { rim, wide }) {
  const [x, w] = wide ? [20, 146] : [36, 114], glass = `M${x + 8},${y}L${x + w - 8},${y}Q${x + w},${y} ${x + w},${y + 8}L${x + w},${y + h - 8}Q${x + w},${y + h} ${x + w - 8},${y + h}L${x + 8},${y + h}Q${x},${y + h} ${x},${y + h - 8}L${x},${y + 8}Q${x},${y} ${x + 8},${y}Z`;
  return (rim ? line(glass, INK, 20) + line(glass, rim, 10) : "") + shape(glass, IRON.base) + inside(glass, line(`M${x + 14},${y + h * 0.5}L${x + 30},${y + 10}`, "#ffffff", 8, 'opacity=".38"') + line(`M${x + 30},${y + h * 0.56}L${x + 46},${y + 16}`, "#ffffff", 8, 'opacity=".38"')) + line(glass, INK, 5);
}

const frameOf = (level) => frame(level === 1 ? 168 : 192);

/** Level 1 is plain, with 2 burners; level 2 has 4 and trims. */
function stove(level, look) {
  const f = frameOf(level), { A, L, R, F, h } = f;
  const top = quad(A, R, F, L), lf = poly4(0, 0, 187, h), rf = poly4(0, 0, 187, h), rich = level > 1;
  const draw = { burner, plate, grille }[look.burner ?? "burner"];
  const front = shape(lf, look.left) + inside(lf, shape(quad([0, 0], [80, 0], [0, 130]), "#ffffff", 0, 'opacity=".14"')) + (look.front ? look.front(h) : [
    line("M0,56L187,56", INK, 5), knobs(rich ? 4 : 2, 30, look.knob), door(82, h - 82 - (rich ? 30 : 20), { rim: rich ? look.rim : null, wide: rich }), handle(82, look.handle, rich),
  ].join("")) + line(lf, INK, W5);
  const side = shape(rf, look.right) + inside(rf, shape(quad([0, h], [0, h * 0.72], [187, h * 0.3], [187, h]), "#000000", 0, 'opacity=".13"')) + line(rf, INK, W5);
  const slab = rich && look.trim ? f.left(shape(poly4(0, 0, 187, 15), look.trim, 5)) + f.right(shape(poly4(0, 0, 187, 15), look.trimDark ?? look.trim, 5)) : "";
  const inset = ([x, y], t) => [x + (192 - x) * t, y + ((A[1] + F[1]) / 2 - y) * t];
  const surface = shape(top, rich && look.trim ? look.trim : look.top) + (rich && look.trim ? shape(quad(...[A, R, F, L].map((p) => inset(p, 0.07))), look.top) : "") + inside(top, shape(quad(A, [A[0] + 60, A[1] + 34], [L[0] + 60, L[1] + 34], L), "#ffffff", 0, 'opacity=".2"')) + line(top, INK, W5);
  const cooktop = look.cooktop ? look.cooktop(f) : spots(f, rich ? 4 : 2).map(([x, y]) => draw(x, y, { s: look.burner === "plate" && rich ? 0.76 : rich ? 1 : 1.12, core: look.core })).join("");
  return feet(f, look.foot) + f.left(front) + f.right(side) + surface + slab + cooktop;
}

const arch = (x, y, w, h) => `M${x},${y + h}L${x},${y + h * 0.5}Q${x},${y + h * 0.18} ${x + w * 0.25},${y + h * 0.16}Q${x + w * 0.4},${y + h * 0.13} ${x + w / 2},${y}Q${x + w * 0.6},${y + h * 0.13} ${x + w * 0.75},${y + h * 0.16}Q${x + w},${y + h * 0.18} ${x + w},${y + h * 0.5}L${x + w},${y + h}Z`;
const fireArch = (h) => { const d = arch(52, 70, 83, h - 98), b = h - 28; return line(d, INK, 18) + line(d, "#8a3a24", 9) + shape(d, "#4a1c10") + inside(d, shape(`M20,${b}q14,-58 34,-30q8,-52 34,-52q26,6 32,46q20,-22 44,36Z`, "#ff8a1f") + shape(`M40,${b}q12,-36 26,-16q12,-34 26,-30q16,6 22,28q14,-10 30,18Z`, "#ffcf3f") + [44, 74, 104, 134].map((x) => disc(x, b, 15, "#b5301c", 4)).join("")) + line(d, INK, 5); };
const mouth = ({ A, F }) => { const y = (A[1] + F[1]) / 2, r = 68, e = (k, fill, w) => `<ellipse cx="192" cy="${y}" rx="${r * k}" ry="${r * k * 0.58}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`; return e(1, "#8a3a24", 6) + e(0.78, "#e2571c", 5) + `<ellipse cx="192" cy="${y + r * 0.12}" rx="${r * 0.58}" ry="${r * 0.3}" fill="#ffb52e"/>`; };

const LOOKS = {
  simples: { burner: "plate", left: "#b9c4de", right: "#8493b6", top: "#a9b8d6", knob: "#ff8a2b", handle: "#ffdf9c", foot: "#b97a50", trim: "#fff0cf", trimDark: "#e8d2a4", rim: "#fff0cf" },
  industrial: { left: "#565b66", right: "#393d47", top: "#62666f", knob: "#ff8a2b", handle: "#ffdf9c", foot: "#b97a50" },
  retro: { burner: "grille", left: "#62cbbf", right: "#46ada2", top: "#fff0cf", knob: "#fff0cf", handle: "#cfd6e2", foot: "#cfd6e2" },
  esmaltado: { left: "#1d6b4b", right: "#124b35", top: "#5a4d58", knob: "#f0b64a", handle: "#f0b64a", foot: "#d99a35", core: "#ffcf3f" },
  gala: { left: "#2b3b6b", right: "#1d294d", top: "#eee6ea", knob: GOLD.base, handle: GOLD.base, foot: GOLD.base, core: GOLD.base },
  tandoor: { left: "#cf6a45", right: "#a94e30", top: "#c45f3c", foot: "#7a3322", front: fireArch, cooktop: mouth },
};

/** Level 1 of the simple stove and level 2 of the others already have their final art. */
const pending = (key) => (key === "simples" ? 2 : 1);

export const STOVES = Object.fromEntries(
  Object.entries(LOOKS).map(([key, look]) => {
    const level = pending(key);
    return [`fogao_${key}_${level}`, () => picture(W, frameOf(level).height, () => stove(level, look))];
  }),
);
