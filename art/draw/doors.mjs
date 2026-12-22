// Doors as flat front views, in the measures of play/ui/scene/door/door-shape.ts.
import { at, box, carving, disc, flower, GOLD, INDIA, INK, inside, line, marigold, paisley, picture, shape, sprout, stud } from "./ornaments.mjs";

const TILE = 271, W = Math.round(0.88 * TILE), H = 74 * 6, POST = Math.round(0.16 * TILE), HEADER = 13 * 6, LIP = Math.round(0.03 * TILE);
const FRAME_W = W + 2 * (POST + LIP), FRAME_H = HEADER + H, EDGE = 6.5;
const IRON = { base: "#444751", dark: "#31333b", light: "#686c79" }, WOOD = { base: "#b26e3a", dark: "#8c5129", light: "#d99257" }, COPPER = { base: "#e08a4a", dark: "#b8622c", light: "#ffbe86" };
const rect = (x, y, w, h) => `M${x},${y}L${x + w},${y}L${x + w},${y + h}L${x},${y + h}Z`;

/** See-through panes, with the slanted shine of the other doors. The body behind them must have holes there. */
function glass(panes) {
  const bands = [[0.42, 0.56], [0.62, 0.66], [0.96, 1.1], [1.16, 1.2], [1.44, 1.56]].map(([a, b]) => `M${a * W},0L${b * W},0L${b * W - 0.55 * H},${H}L${a * W - 0.55 * H},${H}Z`).join("");
  const area = panes.map((p) => rect(...p)).join("");
  return `<path d="${area}" fill="#d6f0f4" fill-opacity=".32"/>` + inside(area, `<path d="${bands}" fill="#d6f0f4" fill-opacity=".45"/>`);
}
const withHoles = (body, panes) => `<mask id="holes" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><path d="${panes.map((p) => rect(...p)).join("")}" fill="#000"/></mask><g mask="url(#holes)">${body}</g>`;
/** Two hinges on the right edge, where every door has them. */
const hinges = (tone) => [49, 321].map((y) => box(221, y, 15, 36, tone.base, 5, 3) + box(224, y + 3, 4, 13, tone.light) + line(`M221,${y + 18}L236,${y + 18}`, INK, 3)).join("");
const outline = () => `<rect x="${EDGE / 2}" y="${EDGE / 2}" width="${W - EDGE}" height="${H - EDGE}" rx="2" fill="none" stroke="${INK}" stroke-width="${EDGE}"/>`;
/** The slanted shine on the top-left corner. */
const cornerShine = (color, opacity = 1) => shape(`M0,0L82,0L0,50Z`, color, 0, `opacity="${opacity}"`);
const rivet = (x, y, r = 4.4) => stud(x, y, r, COPPER);

/** Nothing shows past the rounded corners of the outline. */
const rounded = (w, h, body) => `<clipPath id="edge"><rect width="${w}" height="${h}" rx="4.5"/></clipPath><g clip-path="url(#edge)">${body}</g>`;

function industrialLeaf() {
  const [x0, y0, pw, ph, gap] = [47, 34, 67, 68, 10], panes = [0, 1, 2].flatMap((row) => [0, 1].map((col) => [x0 + col * (pw + gap), y0 + row * (ph + gap), pw, ph]));
  const planks = [0, 1, 2].map((i) => {
    const y = 297 + i * 28;
    return box(47, y, 144, 28, WOOD.base) + box(47, y + 2, 144, 4, WOOD.light) + box(47, y + 23, 144, 5, WOOD.dark) + line(`M${70 + i * 22},${y + 14}l34,0m10,0l8,0`, WOOD.dark, 2.4) + line(`M47,${y}L191,${y}`, INK, 3.4);
  }).join("");
  const bracket = (x, y, sx, sy) => at(x, y, `<g transform="scale(${sx},${sy})">${shape("M0,0L34,0L34,11L11,11L11,34L0,34Z", IRON.base, 3.6)}${line("M3,3L31,3", IRON.light, 2.4)}</g>`) + rivet(x + sx * 6.5, y + sy * 25, 3) + rivet(x + sx * 25, y + sy * 6, 3);
  const body = [
    box(0, 0, W, H, IRON.base), cornerShine(IRON.light), shape(`M${W},120L${W},${H}L60,${H}Z`, IRON.dark, 0, 'opacity=".45"'),
    line(rect(38, 25, 162, 242), IRON.dark, 4), line("M36,267L36,23L202,23", IRON.light, 2.6),
    ...[[20, 24], [218, 24], [20, 146], [218, 146], [218, 282], [20, 282], [119, 282]].map(([x, y]) => rivet(x, y)),
  ].join("");
  const frames = panes.map(([x, y, w, h]) => line(rect(x, y, w, h), INK, 4.4) + line(`M${x - 4},${y + h + 4.4}L${x + w + 4},${y + h + 4.4}`, IRON.light, 2)).join("");
  const kick = box(0, 396, W, 48, COPPER.base) + shape("M0,396L92,396L58,444L0,444Z", COPPER.light) + box(0, 432, W, 12, COPPER.dark) + line(`M0,396L${W},396`, INK, 5) + [22, 119, 216].map((x) => disc(x, 417, 4.8, IRON.base, 3) + disc(x - 1.4, 415.6, 1.5, "#a9adb8")).join("");
  const pull = [
    ...[181, 257].map((y) => disc(25, y, 14.5, IRON.base, 5) + line(`M15.5,${y - 3}A10,10 0 0 1 25,${y - 10}`, IRON.light, 3)),
    box(15.5, 175, 19, 88, COPPER.base, 5, 9.5), box(19, 181, 4.6, 58, COPPER.light, 0, 2.3), box(29, 184, 3, 72, COPPER.dark, 0, 1.5), ...[196, 236].map((y) => box(12.5, y, 25, 10, COPPER.base, 4, 3) + box(16, y + 2, 7, 3, COPPER.light)),
  ].join("");
  return [withHoles(body, panes), glass(panes), frames, planks, line(rect(47, 297, 144, 84), INK, 5), bracket(44, 294, 1, 1), bracket(194, 294, -1, 1), bracket(44, 384, 1, -1), bracket(194, 384, -1, -1), kick, outline(), hinges(IRON), pull].join("");
}

/** Header and posts around an opening of exactly W x H, which stays empty. */
function casing(post, header, tone) {
  const posts = [LIP, LIP + POST + W].map((x) => {
    const area = rect(x, HEADER - 10, POST, H + 10);
    return shape(area, tone.base) + inside(area, at(x, HEADER, post)) + `<rect x="${x + EDGE / 2}" y="${HEADER - 10}" width="${POST - EDGE}" height="${H + 10 - EDGE / 2}" fill="none" stroke="${INK}" stroke-width="${EDGE}"/>`;
  }).join("");
  return posts + inside(rect(1, 1, FRAME_W - 2, HEADER - 2), box(0, 0, FRAME_W, HEADER, tone.base) + header) + `<rect x="${EDGE / 2}" y="${EDGE / 2}" width="${FRAME_W - EDGE}" height="${HEADER - EDGE}" rx="2" fill="none" stroke="${INK}" stroke-width="${EDGE}"/>`;
}

function industrialFrame() {
  const post = [
    box(6, 0, 10, H, IRON.light), box(POST - 14, 0, 8, H, IRON.dark), box(15.5, 0, 12, H, IRON.dark), line(`M15.5,0L15.5,${H}M27.5,0L27.5,${H}`, INK, 2.6),
    ...[0, 1, 2, 3].map((i) => box(4, 34 + i * 116, POST - 8, 28, IRON.base, 3.6) + box(7, 37 + i * 116, POST - 15, 3, IRON.light) + rivet(13, 49 + i * 116, 3.4) + rivet(POST - 13, 49 + i * 116, 3.4)),
  ].join("");
  const end = (x) => box(x, 0, 62, HEADER, IRON.base, 5) + (x < 100 ? shape(`M0,0L62,0L18,40L0,40Z`, IRON.light) : "") + [[18, 21], [44, 21], [18, 57], [44, 57]].map(([dx, y]) => rivet(x + dx, y, 4.8)).join("");
  const cog = Array.from({ length: 10 }, (_, i) => at(FRAME_W / 2, HEADER / 2, box(-5.5, -31, 11, 14, COPPER.base, 4, 2), { turn: i * 36 })).join("");
  const c = [FRAME_W / 2, HEADER / 2], bean = "M-9,4C-11,-6 -2,-13 7,-9C13,-4 9,8 0,11C-5,12 -8,9 -9,4Z";
  return casing(post, [
    box(0, 0, FRAME_W, HEADER, WOOD.base), box(0, 6, FRAME_W, 9, WOOD.light), box(0, 62, FRAME_W, 16, WOOD.dark), line("M0,38L340,38", INK, 3), box(0, 40, FRAME_W, 4, WOOD.light), line("M78,27l34,0m9,0l8,0M214,28l40,0M84,54l22,0M222,53l12,0m9,0l22,0", WOOD.dark, 2.6),
    end(0), end(FRAME_W - 62), cog, disc(...c, 23, COPPER.base, 4), line(`M${c[0] - 18},${c[1] + 2}A18,18 0 0 1 ${c[0] + 3},${c[1] - 18}`, COPPER.light, 4), disc(...c, 14.5, IRON.dark, 3.4), at(...c, shape(bean, COPPER.base, 2.4) + line("M5,-8C-2,-4 3,2 -5,9", INK, 2.4), { scale: 0.95 }),
  ].join(""), IRON);
}

const TEAK = { base: INDIA.teak, dark: INDIA.teakDark, light: INDIA.teakLight };
/** A cusped Indian arch, `w` wide between its sides, centered on x. */
const arch = (x, top, w, bottom) => { const h = w / 2, side = (s) => [[-0.02, 0.2, -0.24, 0.3, -0.4, 0.32], [-0.62, 0.3, -0.72, 0.46, -0.7, 0.58], [-0.92, 0.56, -1, 0.72, -1, 0.92]].map(([a, b, c, d, e, f]) => [a * s * h, b * h, c * s * h, d * h, e * s * h, f * h]);
  const go = (list) => list.map(([a, b, c, d, e, f]) => `C${x + a},${top + b} ${x + c},${top + d} ${x + e},${top + f}`).join(""), left = side(1), right = side(-1);
  const points = [[x, top], ...right.map((c) => [x + c[4], top + c[5]])], back = right.map((c, i) => [c, points[i]]).reverse().map(([[a, b, cx, d], [px, py]]) => `C${x + cx},${top + d} ${x + a},${top + b} ${px},${py}`).join("");
  return `M${x},${top}${go(left)}L${x - h},${bottom}L${x + h},${bottom}L${points[3][0]},${points[3][1]}${back}Z`; };

function indianLeaf() {
  const C = 124, panel = arch(C, 44, 144, 268), leaf = (turn, h, w) => at(C, 226, shape(`M0,0C${-w},${-h * 0.3} ${-w * 0.8},${-h * 0.75} 0,${-h}C${w * 0.8},${-h * 0.75} ${w},${-h * 0.3} 0,0Z`, INDIA.indigo, 3) + line(`M0,-6L0,${-h * 0.7}`, "#5468c0", 2), { turn });
  const plant = [line(`M${C},236L${C},150`, INK, 8), line(`M${C},236L${C},150`, INDIA.yellow, 3.4), leaf(-62, 46, 13), leaf(62, 46, 13), leaf(-30, 36, 9), leaf(30, 36, 9), flower(C, 148, 36), sprout(C, 106, 20, INDIA.yellow, 0, 2.2), paisley(C - 48, 158, 1.05), paisley(C + 48, 158, 1.05, { flip: true }), ...[-54, -27, 0, 27, 54].map((dx) => marigold(C + dx, 254, dx ? 11 : 13))].join("");
  const lattice = "M48,311L200,311L200,391L48,391Z", mesh = Array.from({ length: 15 }, (_, i) => `M${20 + i * 20},306l-92,92M${-40 + i * 20},306l92,92`).join("");
  const studs = [...[24, 296, 407].map((y) => [24, y]), ...[24, 296, 407].map((y) => [214, y]), ...[100, 153, 206, 259].map((y) => [212, y]), ...[66, 115].map((y) => [29, y]), [29, 272]];
  return [
    box(0, 0, W, H, TEAK.base), cornerShine(TEAK.light, 0.75), shape(`M${W},150L${W},${H}L80,${H}Z`, TEAK.dark, 0, 'opacity=".4"'),
    line(rect(12.5, 12.5, W - 25, H - 25), INK, 7), line(rect(12.5, 12.5, W - 25, H - 25), GOLD.base, 3.4),
    carving(58, 82, 1.05, TEAK.light, { flip: false, turn: -8 }), carving(190, 82, 1.05, TEAK.light, { flip: true, turn: 8 }),
    line(panel, INK, 15), line(panel, GOLD.base, 9), line(panel, GOLD.light, 2.4), shape(panel, INDIA.saffron), inside(panel, shape("M52,268L52,110L124,40L160,60L52,190Z", "#ffa63c", 0, 'opacity=".7"') + shape("M52,254L196,254L196,270L52,270Z", INDIA.saffronDark)), line(panel, INK, 3), plant,
    shape(lattice, TEAK.dark), inside(lattice, line(mesh, INK, 8) + line(mesh, GOLD.base, 4)), line(lattice, INK, 12), line(lattice, GOLD.base, 6), line("M200,391L48,391", GOLD.dark, 2.4), flower(C, 351, 27), ...[[48, 311], [200, 311], [48, 391], [200, 391]].map(([x, y]) => flower(x, y, 12)),
    ...studs.map(([x, y]) => stud(x, y, 4)), box(0, 418, W, 26, GOLD.base), shape("M0,418L104,418L84,444L0,444Z", GOLD.light), box(0, 434, W, 10, GOLD.dark), line(`M0,418L${W},418`, INK, 4.6), ...[24, 72, 119, 166, 214].map((x) => disc(x, 427, 3.2, TEAK.base, 2)),
    outline(), hinges(GOLD),
    box(13, 176, 26, 84, GOLD.base, 5, 13), box(17.5, 184, 4.6, 52, GOLD.light, 0, 2.3), stud(26, 188, 3), stud(26, 250, 3), disc(26, 208, 7.5, GOLD.dark, 3.4), `<circle cx="26" cy="222" r="14.5" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="26" cy="222" r="14.5" fill="none" stroke="${GOLD.base}" stroke-width="5.4"/>`, line("M13.6,217A14,14 0 0 1 22,208.6", GOLD.light, 2.6), disc(26, 208, 5, GOLD.base, 2.6),
  ].join("");
}

function indianFrame() {
  const mid = POST / 2;
  const plaque = (y) => { const d = `M${mid},${y}C${mid + 3},${y + 7} ${mid + 11},${y + 5} ${mid + 11},${y + 14}L${mid + 11},${y + 86}C${mid + 11},${y + 95} ${mid + 3},${y + 93} ${mid},${y + 100}C${mid - 3},${y + 93} ${mid - 11},${y + 95} ${mid - 11},${y + 86}L${mid - 11},${y + 14}C${mid - 11},${y + 5} ${mid - 3},${y + 7} ${mid},${y}Z`; return line(d, INK, 7.5) + line(d, GOLD.base, 4) + shape(d, INDIA.saffron) + flower(mid, y + 50, 11.5) + paisley(mid, y + 24, 0.52) + paisley(mid, y + 76, 0.52, { turn: 180 }); };
  const post = [box(6, 0, 4, H, TEAK.light), box(POST - 10, 0, 4, H, TEAK.dark), ...[24, 168, 312].map(plaque), ...[12, 136, 156, 280, 300, 424].map((y) => stud(mid, y, 3.6))].join("");
  const c = FRAME_W / 2, cusps = `M14,66L14,50Q14,34 32,34Q34,22 52,23Q58,13 78,14L${FRAME_W - 78},14Q${FRAME_W - 58},13 ${FRAME_W - 52},23Q${FRAME_W - 34},22 ${FRAME_W - 32},34Q${FRAME_W - 14},34 ${FRAME_W - 14},50L${FRAME_W - 14},66Z`;
  return casing(post, [
    shape("M0,0L120,0L0,52Z", TEAK.light, 0, 'opacity=".75"'), box(0, 68, FRAME_W, 10, TEAK.dark), line(cusps, INK, 7), shape(cusps, INDIA.saffron), inside(cusps, shape("M14,66L14,14L150,14L90,66Z", "#ffa63c", 0, 'opacity=".7"')), line(cusps, GOLD.light, 3.4),
    ...[-1, 1].flatMap((s) => [paisley(c + s * 52, 41, 0.92, { flip: s > 0 }), flower(c + s * 88, 41, 15), at(c + s * 121, 41, sprout(0, 11, 19, INDIA.indigo, 0, 2.4)), stud(c + s * 157, 17, 3.6), stud(c + s * 136, 17, 3)]),
    sprout(c - 27, 40, 13, INDIA.yellow, -90, 1.8), sprout(c + 27, 40, 13, INDIA.yellow, 90, 1.8), flower(c, 40, 25),
  ].join(""), TEAK);
}

export const DOORS = {
  porta_industrial_folha: () => picture(W, H, () => rounded(W, H, industrialLeaf())),
  porta_industrial_batente: () => picture(FRAME_W, FRAME_H, industrialFrame),
  porta_indiana_folha: () => picture(W, H, () => rounded(W, H, indianLeaf())),
  porta_indiana_batente: () => picture(FRAME_W, FRAME_H, indianFrame),
};
