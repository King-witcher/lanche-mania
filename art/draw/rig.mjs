// Shared skeleton of the hand-drawn (SVG) people: joints per pose, limbs, face. Measured over the approved PNG cast.
// Design space: 336x396, floor at y=395, chin at y=168, light from the top-left. Front looks bottom-left; back, top-right.
export const INK = "#321c10";
let uid = 0, sw = 4.6;
/** Before each drawing: its clip ids start over, so the same drawing is always the same file. */
export const resetIds = () => { uid = 0; };
/** Strokes keep the same width on screen whatever the group's scale. */
export const setScale = (k) => { sw = 4.6 / k; };
export const line = (d, color = INK, w = 1, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${(sw * w).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const flat = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
/** A filled shape with `inside` clipped to it, under its own outline. */
export function shape(d, fill, inside = "", w = 1) {
  const id = `c${uid++}`;
  return `${flat(d, fill)}${inside ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inside}</g>` : ""}${line(d, INK, w)}`;
}
export const dot = (x, y, rx, ry, fill, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ""}/>`;
export const ring = (x, y, rx, ry, fill, w = 1, inside = "") => shape(`M${x - rx},${y}a${rx},${ry} 0 1 1 ${2 * rx},0a${rx},${ry} 0 1 1 ${-2 * rx},0Z`, fill, inside, w);
export const move = (dx, dy, body, rot = 0, cx = 0, cy = 0) => `<g transform="translate(${dx} ${dy})${rot ? ` rotate(${rot} ${cx} ${cy})` : ""}">${body}</g>`;
/** Curly outline: each stretch between points bulges out (points clockwise). `r`: 0.5 is a half circle, more is flatter. */
export const curls = (pts, r = 0.56, close = true) => pts.reduce((d, [x, y], i) => {
  if (!i) return `M${x},${y}`;
  const [px, py] = pts[i - 1], R = (Math.hypot(x - px, y - py) * r).toFixed(1);
  return `${d}A${R},${R} 0 0 1 ${x},${y}`;
}, "") + (close ? (() => { const [x, y] = pts[0], [px, py] = pts.at(-1), R = (Math.hypot(x - px, y - py) * r).toFixed(1); return `A${R},${R} 0 0 1 ${x},${y}Z`; })() : "");

/** Locks drawn as crescents: [x, y, radius, rotation]. */
export const locks = (list, fill) => list.map(([x, y, r, rot = 0]) => `<path transform="rotate(${rot} ${x} ${y})" d="M${x - r},${y}A${r},${r} 0 0 1 ${x + r},${y}A${r * 1.18},${r * 1.18} 0 0 0 ${x - r},${y}Z" fill="${fill}" stroke="${fill}" stroke-width="1.4" stroke-linejoin="round"/>`).join("");

/** Joints are [x, y, width]; samples the smooth line through them. */
function sample(joints, t0, t1, n = 14) {
  const at = (t) => {
    const s = t * (joints.length - 1), i = Math.min(joints.length - 2, Math.floor(s)), u = s - i, p = (k) => joints[Math.max(0, Math.min(joints.length - 1, k))];
    const cr = (c) => { const [a, b, d, e] = [p(i - 1)[c], p(i)[c], p(i + 1)[c], p(i + 2)[c]]; return 0.5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u ** 3); };
    return [cr(0), cr(1), p(i)[2] + (p(i + 1)[2] - p(i)[2]) * u];
  };
  return Array.from({ length: n + 1 }, (_, k) => { const t = t0 + ((t1 - t0) * k) / n, [x, y, w] = at(t), e = 0.01, a = at(Math.max(0, t - e)), b = at(Math.min(1, t + e)), len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, y, w, tx: (b[0] - a[0]) / len, ty: (b[1] - a[1]) / len }; });
}
const side = (p, k) => [p.x - p.ty * p.w * k, p.y + p.tx * p.w * k].map((v) => +v.toFixed(1));
/** Outline of a limb between two shares of its length. `cap`: how far its end bulges. */
export function limbPath(joints, { from = 0, to = 1, grow = 0, start = 6, end = 3 } = {}) {
  const s = sample(joints.map(([x, y, w]) => [x, y, w + grow]), from, to), a = s.map((p) => side(p, 0.5)), b = s.map((p) => side(p, -0.5)).reverse(), first = s[0], last = s.at(-1);
  const tip = [last.x + last.tx * end * 2, last.y + last.ty * end * 2], root = [first.x - first.tx * start * 2, first.y - first.ty * start * 2];
  return `M${a.join("L")}Q${tip.map((v) => v.toFixed(1))} ${b[0]}L${b.slice(1).join("L")}Q${root.map((v) => v.toFixed(1))} ${a[0]}Z`;
}
/** The strip of a limb on its shaded side. */
export function limbShade(joints, { from = 0, to = 1, grow = 0, end = 3 }, dir) {
  const s = sample(joints.map(([x, y, w]) => [x, y, w + grow]), from, to), last = s.at(-1);
  const outer = s.map((p) => side(p, 0.5 * dir)), inner = s.map((p) => side(p, 0.2 * dir)).reverse();
  return `M${outer.join("L")}L${(last.x + last.tx * end).toFixed(1)},${(last.y + last.ty * end).toFixed(1)}L${inner.join("L")}Z`;
}
export function limb(joints, fill, shade, opts = {}, inside = "") {
  return shape(limbPath(joints, opts), fill, (shade ? flat(limbShade(joints, opts, opts.dir ?? -1), shade) : "") + inside);
}
/** A line across a limb, such as a cuff. */
export function band(joints, t, { color = INK, w = 0.7, grow = 0, bulge = 3 } = {}) {
  const [p] = sample(joints.map(([x, y, q]) => [x, y, q + grow]), t, t, 1), a = side(p, 0.5), b = side(p, -0.5);
  return line(`M${a}Q${(p.x + p.tx * bulge * 2).toFixed(1)},${(p.y + p.ty * bulge * 2).toFixed(1)} ${b}`, color, w);
}
export const pointOn = (joints, t) => { const [p] = sample(joints, t, t, 1); return p; };

/** Where everything is in each pose. `far` is the side drawn first (left of the screen); feet are [x, y, rotation]. */
export const POSES = {
  frente: {
    up: [0, 0],
    arms: { far: [[147, 192, 23], [131, 221, 26], [124, 248, 26]], near: [[199, 191, 24], [208, 222, 28], [212, 256, 29]] },
    hands: { far: [121, 262, 8], near: [212, 274, 0] },
    legs: { far: [[153, 258, 36], [156, 308, 32], [159, 356, 29]], near: [[187, 260, 40], [189, 312, 36], [191, 362, 33]] }, feet: { far: [159, 354, 0], near: [191, 361, 0] },
  },
  frente_passo_1: {
    up: [0, 1],
    arms: { far: [[147, 192, 23], [126, 216, 26], [107, 234, 25]], near: [[199, 191, 24], [215, 220, 28], [229, 247, 28]] },
    hands: { far: [100, 243, 40], near: [235, 262, -22] },
    legs: { far: [[160, 258, 34], [188, 292, 33], [204, 320, 30]], near: [[184, 260, 40], [170, 310, 36], [152, 356, 33]] }, feet: { far: [207, 320, -52], near: [151, 355, 4] },
  },
  frente_passo_2: {
    up: [0, 1],
    arms: { far: [[147, 192, 23], [130, 219, 26], [118, 244, 26]], near: [[199, 191, 24], [196, 226, 28], [172, 244, 26]] },
    hands: { far: [113, 256, 16], near: [159, 251, 66] },
    legs: { far: [[158, 258, 36], [143, 306, 32], [126, 350, 29]], near: [[186, 260, 40], [207, 296, 36], [222, 326, 32]] }, feet: { far: [125, 349, 4], near: [225, 326, -50] },
  },
  frente_sentado: {
    up: [-7, 14], sit: true,
    arms: { far: [[147, 192, 23], [133, 222, 26], [126, 242, 25]], near: [[199, 191, 24], [205, 232, 28], [178, 254, 26]] },
    hands: { far: [122, 252, 62], near: [160, 262, 72] },
    legs: { far: [[98, 300, 32], [97, 326, 31], [97, 352, 29]], near: [[129, 308, 36], [129, 334, 34], [129, 360, 33]] }, feet: { far: [97, 351, 0], near: [129, 360, 0] },
  },
  costas: {
    up: [0, 0],
    arms: { far: [[134, 193, 23], [123, 222, 26], [119, 250, 26]], near: [[186, 192, 24], [198, 224, 28], [207, 262, 29]] },
    hands: { far: [116, 264, 4], near: [211, 278, -6] },
    legs: { far: [[144, 258, 34], [143, 310, 31], [143, 360, 28]], near: [[175, 260, 40], [175, 312, 36], [174, 364, 33]] }, feet: { far: [144, 359, 0], near: [175, 363, 0] },
  },
  costas_passo_1: {
    up: [0, 1],
    arms: { far: [[134, 193, 23], [115, 222, 26], [101, 244, 25]], near: [[186, 192, 24], [201, 224, 28], [220, 228, 26]] },
    hands: { far: [95, 256, 24], near: [232, 226, -80] },
    legs: { far: [[148, 258, 34], [164, 298, 32], [184, 332, 29]], near: [[174, 260, 40], [152, 306, 36], [128, 348, 33]] }, feet: { far: [186, 330, -8], near: [127, 349, 42] },
  },
  costas_passo_2: {
    up: [0, 1],
    arms: { far: [[134, 193, 23], [118, 221, 26], [108, 240, 25]], near: [[186, 192, 24], [194, 226, 28], [192, 256, 28]] },
    hands: { far: [103, 252, 18], near: [189, 270, 14] },
    legs: { far: [[148, 258, 34], [128, 304, 32], [106, 344, 29]], near: [[172, 260, 40], [186, 304, 36], [204, 344, 32]] }, feet: { far: [105, 344, 42], near: [206, 343, -6] },
  },
};

/** Wider people have their arms further out, and every horizontal measure of the trunk stretched around x=170. */
export const widen = (joints, dx, k = 1) => joints.map(([x, y, w]) => [x + dx, y, w * k]);

const HAND = "M-13,-14C-17,-2 -17,10 -8,16C2,21 14,16 16,4C17,-4 15,-10 12,-15Z";
export function hand([x, y, rot], skin, shade, back = false) {
  const thumb = back ? "" : line("M-6,3Q-3,10 3,12", INK, 0.6);
  return move(x, y, shape(HAND, skin, flat("M4,-16C10,0 4,12 -8,18L18,20L20,-16Z", shade)) + thumb, rot);
}

/** Thigh and shin of who sits, as one bent shape; `k` thins it around its own axis. */
export function bentLeg(which, fill, shade, k = 1) {
  const [dx, dy] = which === "far" ? [-31, -8] : [0, 0], t = (1 - k) * 17;
  const d = `M190,${270 + t} L136,${273 + t} C${120 + t},${273 + t} ${112 + t},${280 + t} ${112 + t},296 L${113 + t},358 Q129,366 ${146 - t},361 L${147 - t},${316 - t} L188,${310 - t} C202,${306 - t} 207,296 206,280 Z`;
  return move(dx, dy, shape(d, fill, flat("M136,300 C146,304 150,310 150,318 L150,370 L138,370 L137,316 Z", shade) + flat("M150,312 L210,300 L210,330 L146,330Z", shade)));
}

/** Everything that makes a face, from the bottom-left. */
export function face({ skin, shade, blush = "#f08a6c", blushY = 151, lashes = false, brow = INK, browW = 1.25, brows = ["M118,103Q126,96 135,102", "M160,105Q172,97 187,110"], mouth = "M138,148Q146,156 155,149", mouthColor = INK, eye = "#2a160d", under = "", over = "" }) {
  const outline = "M113,98C111,116 111,130 115,140C121,156 141,168 165,168C184,168 197,161 206,151L214,116L204,60L130,60Z";
  const eyes = `${flat("M160,119C168,112 181,118 184,135C182,143 176,146 168,145Z", "#fdf0e0")}${flat("M118,112C121,106 131,106 134,113L131,134C124,137 118,130 118,112Z", "#fdf0e0")}
    ${dot(166, 130.5, 7.6, 14.6, eye)}${dot(127, 121.5, 5.8, 13.8, eye)}${dot(163.4, 124.8, 3, 4.6, "#fff")}${dot(125.6, 116.2, 2.4, 4.2, "#fff")}${dot(168.6, 138, 1.7, 2.3, "#8a5b3c")}${dot(128.6, 128.6, 1.3, 2, "#8a5b3c")}
    ${line("M158,122C162,112 177,112 184,133", INK, 0.85)}${line("M118,113C121,106 129,105 134,111", INK, 0.8)}${lashes ? line("M180,122L188,117M184,129L191,126", INK, 0.7) + line("M118,111L113,107", INK, 0.7) : ""}`;
  const ear = shape("M199,136C199,122 213,114 225,120C236,126 236,142 228,149C220,156 210,155 204,150", skin) + line("M211,144C212,135 218,130 226,131", shade, 1.3);
  return `${shape(outline, skin, under)}${dot(181, blushY, 8.4, 6.2, blush, -4)}${dot(120, 141, 4, 6.6, blush)}${dot(137.5, 137.5, 3.5, 2.9, shade)}${eyes}
    ${line(brows[0], brow, browW)}${line(brows[1], brow, browW)}${line(mouth, mouthColor, 0.75)}${over}${ear}`;
}
/** The sliver of cheek, and the ear, seen from behind. */
export const napeAndEar = ({ skin, shade }) => shape("M150,140L150,170Q178,174 200,158Q214,146 217,120L200,110Z", skin, flat("M150,150Q190,160 214,130L190,120Z", shade)) + shape("M203,146C200,132 206,120 214,120C222,122 221,138 214,146C210,151 206,151 203,146Z", skin) + line("M209,140Q208,132 213,128", shade, 1);
export const neck = ({ skin, shade }, back) => back ? shape("M150,150L152,182L184,182L184,150Z", skin, flat("M140,150H200V172H140Z", shade)) : shape("M153,154L155,186L186,184L186,152Z", skin, flat("M140,150H200V174Q170,180 140,170Z", shade));
