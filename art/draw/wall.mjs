// Wall pieces, seen from the front.
import { at, box, disc, fan, flower, GOLD, INDIA, INK, inside, line, marigold, NAVY, paisley, petal, polar, poly, picture, scallop, shape, stud } from "./ornaments.mjs";

const SKIN = { base: "#e6dcd0", dark: "#c4b4a8", light: "#f6efe5", ear: "#eba79b" };

/** In profile, looking left, trunk up; about 215 x 135 with its feet at y = 146. */
function elephant() {
  const body = "M66,40C92,22 142,18 166,40C184,56 186,82 184,106L182,139Q182,146 175,146L154,146Q147,146 147,139L145,117C132,122 118,122 107,118L106,139Q106,146 99,146L78,146Q71,146 71,139L68,108Z";
  const head = "M74,30C60,10 30,11 18,32C12,42 13,52 11,60C9,68 1,68 -1,60C-4,50 0,40 -8,31C-13,26 -24,29 -24,36C-24,40 -18,40 -17,45C-16,62 -20,84 2,92C14,96 24,92 32,90C48,98 72,92 82,74Z";
  const blanket = "M96,26C116,16 144,18 160,33L164,90Q130,101 97,93Z";
  const ear = "M60,37C74,22 102,31 106,53C109,74 97,93 83,99C70,94 59,79 57,63C55,52 55,43 60,37Z";
  const cap = "M26,23C38,9 60,10 73,28C64,29 57,31 53,34C51,42 46,47 40,50C37,43 32,37 26,23Z";
  const anklet = (x, y, w) => box(x, y, w, 8, GOLD.base, 2.6, 2);
  const nails = (x) => [0, 9, 18].map((dx) => shape(`M${x + dx - 3.6},146A3.6,4.6 0 0 1 ${x + dx + 3.6},146Z`, SKIN.light, 1.8)).join("");
  const leg = (x) => shape(`M${x},96L${x + 2},135Q${x + 2},141 ${x + 8},141L${x + 24},141Q${x + 30},141 ${x + 30},135L${x + 30},96Z`, SKIN.dark, 4) + anklet(x + 2, 120, 28);
  const fringe = Array.from({ length: 8 }, (_, i) => { const t = i / 7, x = 101 + t * 59, y = 95 + Math.sin(t * Math.PI) * 4 - t * 2; return shape(`M${x - 3.2},${y}L${x + 3.2},${y}L${x + 2.6},${y + 9}L${x - 2.6},${y + 9}Z`, INDIA.yellow, 1.8); }).join("");
  const mirror = (x, y, r = 5) => shape(scallop(x, y, r + 1.4, 8), INDIA.yellow, 1.8) + disc(x, y, r - 1.2, "#d2eef0") + line(`M${x - 1.8},${y + 1}L${x + 1},${y - 1.8}`, "#ffffff", 1.4);
  return [
    line("M180,62C194,66 198,80 194,96", INK, 9), line("M180,62C194,66 198,80 194,96", SKIN.base, 3.4), at(194, 92, petal(17, 7, "#7a5a4c", 2.6), { turn: 184 }),
    leg(48), leg(122),
    shape(body, SKIN.base), inside(body, shape("M172,36C180,68 172,94 152,104C134,112 112,109 96,101C95,116 96,132 95,150L110,150L110,122L148,122L148,114C158,112 164,108 168,102C167,118 168,134 167,150L192,150L192,36Z", SKIN.dark)), line(body, INK, 4.4),
    anklet(71, 126, 35), anklet(147, 126, 35), nails(80), nails(156),
    fringe, shape(blanket, INDIA.magenta, 4), inside(blanket, [
      shape("M138,10L170,10L170,110L146,110Z", INDIA.magentaDark, 0, 'opacity=".55"'), line("M96,82Q130,91 165,79", INK, 15), line("M96,82Q130,91 165,79", INDIA.saffron, 11), line("M102,24L103,96", INDIA.saffron, 9), line("M158,24L162,96", INDIA.saffron, 9), line("M108,22L109,76Q132,81 154,74L151,22", INDIA.yellow, 2.4),
      ...[0, 1, 2, 3, 4].map((i) => mirror(108 + i * 12, [85.2, 87, 87.4, 86.4, 84][i], 4)),
    ].join("")), line(blanket, INK, 4), flower(131, 52, 15), mirror(119, 34, 4), mirror(143, 34, 4), mirror(118, 70, 4), mirror(145, 69, 4),
    shape(head, SKIN.base), inside(head, shape("M-26,62C-20,84 -2,88 10,84C22,80 30,82 40,80C56,80 66,72 72,58L90,70L70,100L-10,104L-30,84Z", SKIN.dark) + shape("M22,30C30,16 46,14 56,18C42,20 32,28 26,42Z", SKIN.light)), line(head, INK, 4.4),
    ...["M-17,52C-13,54 -8,53 -4,50", "M-16,64C-11,65 -6,63 -2,59", "M-11,77C-7,75 -2,71 0,67"].map((d) => line(d, INK, 2)), line("M-22,36L-15,37", INK, 2),
    line("M33,82Q41,88 48,80", INK, 2.8), shape("M29,75C28,86 16,94 4,91C13,87 17,81 18,73Z", "#fffaf0", 2.8),
    disc(46, 71, 5.4, "#ee9a86"), `<ellipse cx="33.5" cy="60" rx="4.6" ry="6.2" fill="${INK}"/>`, disc(32, 57.4, 1.9, "#ffffff"), line("M39,57L43,54", INK, 2.2), line("M38,62L42.5,61", INK, 2.2),
    shape(ear, SKIN.base), inside(ear, shape("M100,28L116,60L86,106L70,96C92,86 98,62 88,34Z", SKIN.dark)), at(0, 0, shape("M66,45C76,35 92,41 94,55C95,69 89,79 81,85C73,80 66,72 65,61C64,53 64,48 66,45Z", SKIN.ear)), line(ear, INK, 4.4),
    shape(cap, INDIA.magenta, 3.4), line("M33,25C43,17 57,18 65,26C58,27 52,30 49,33C47,38 45,41 41,43C39,37 36,32 33,25Z", INDIA.yellow, 2.4), disc(47, 26, 4.4, INDIA.saffron, 1.8), disc(39.6, 48.5, 3.2, GOLD.base, 2),
    stud(74, 98, 3.4), stud(83, 101, 4), stud(92, 98, 3.4),
  ].join("");
}

function marigoldPlant() {
  const stem = (d) => line(d, INK, 8) + line(d, "#6f9a3c", 3.2);
  const leaf = (x, y, turn, h = 24) => at(x, y, petal(h, 9, "#6f9a3c", 3) + line(`M0,-3L0,${-h * 0.62}`, "#42682a", 1.8), { turn });
  return [stem("M0,0C-2,-30 2,-60 0,-92"), stem("M0,-26C-10,-34 -20,-42 -22,-58"), stem("M0,-20C10,-30 20,-36 23,-50"),
    leaf(0, -4, -68, 28), leaf(0, -4, 68, 28), leaf(0, -44, -52, 20), leaf(1, -46, 54, 20), leaf(-15, -40, -86, 16), leaf(16, -34, 84, 16),
    marigold(-23, -62, 14), marigold(24, -54, 14), marigold(0, -98, 18)].join("");
}

function tapestry() {
  const L = 24, R = 436, TOP = 34, BOTTOM = 262, BAND = 32, cloth = `M${L},${TOP}L${R},${TOP}L${R},${BOTTOM}L${L},${BOTTOM}Z`;
  const [l, r, t, b] = [L + BAND, R - BAND, TOP + BAND, BOTTOM - BAND], field = `M${l},${t}L${r},${t}L${r},${b}L${l},${b}Z`;
  const along = (from, to, count) => Array.from({ length: count + 1 }, (_, i) => [from + ((to - from) * i) / count, i % 2 === 0]);
  const mid = BAND / 2, borders = [
    ...along(L + mid, R - mid, 10).flatMap(([x, blossom], i) => [TOP + mid, BOTTOM - mid].map((y) => (blossom ? flower(x, y, 11.5) : paisley(x, y, 0.62, { flip: i > 5, turn: y > 150 ? 180 : 0 })))),
    ...along(TOP + mid, BOTTOM - mid, 4).slice(1, -1).flatMap(([y, blossom]) => [L + mid, R - mid].map((x) => (blossom ? flower(x, y, 11.5) : paisley(x, y, 0.62, { flip: x > 200 })))),
  ].join("");
  const tassels = Array.from({ length: 19 }, (_, i) => { const x = L + 8 + (i * (R - L - 16)) / 18; return shape(`M${x - 4},268L${x + 4},268L${x + 8},289Q${x},293 ${x - 8},289Z`, INDIA.saffron, 3) + line(`M${x - 2},275L${x - 3},286`, "#ffc270", 2) + line(`M${x + 3},275L${x + 4},286`, INDIA.saffronDark, 2) + disc(x, 266, 4.4, INDIA.magenta, 2.6); }).join("");
  const loops = Array.from({ length: 8 }, (_, i) => { const x = L + 6 + (i * (R - L - 12 - 26)) / 7; return shape(`M${x},9Q${x},4 ${x + 5},4L${x + 21},4Q${x + 26},4 ${x + 26},9L${x + 26},38L${x},38Z`, i % 2 ? INDIA.magenta : INDIA.saffron, 4) + line(`M${x + 6},9L${x + 6},32`, i % 2 ? "#e0558c" : "#ffb35c", 3) + line(`M${x + 1},24L${x + 25},24`, INK, 2); }).join("");
  const dots = [[84, 80], [140, 78], [172, 88], [330, 82], [388, 82], [120, 122], [332, 126], [70, 128], [392, 128], [70, 168], [390, 170]].map(([x, y], i) => (i % 3 ? disc(x, y, 2.6, INDIA.yellow) : at(x, y, [0, 90, 180, 270].map((turn) => at(0, 0, petal(7, 2.6, INDIA.yellow), { turn })).join("")))).join("");
  const ground = `M${l},${b - 13}${Array.from({ length: 12 }, () => `q${(r - l) / 24},-9 ${(r - l) / 12},0`).join("")}L${r},${b}L${l},${b}Z`;
  return [
    line("M14,15L446,15", INK, 17), line("M14,15L446,15", GOLD.dark, 9), line("M14,12.6L446,12.6", GOLD.light, 3.2),
    ...[13, 447].map((x) => disc(x, 15, 9.5, GOLD.base, 4.4) + disc(x - 3, 12, 2.8, GOLD.light)),
    tassels, shape(cloth, INDIA.saffron), line(`M${L + 5},${TOP + 5}L${R - 5},${TOP + 5}L${R - 5},${BOTTOM - 5}L${L + 5},${BOTTOM - 5}Z`, INDIA.yellow, 3),
    shape(field, INDIA.indigo), inside(field, shape(`M${l},${t}L${l + 120},${t}L${l},${t + 84}Z`, "#3f4f9f") + shape(ground, "#5f8a3a", 3.4) + line(`M${l},${b - 5}L${r},${b - 5}`, INDIA.yellow, 2.2, 'stroke-dasharray="7 7"')),
    line(field, INDIA.yellow, 9), line(field, INK, 3), borders, dots,
    at(98, b - 8, marigoldPlant()), at(364, b - 8, marigoldPlant(), { flip: true }), at(148, b - 6 - 146 * 0.97, elephant(), { scale: 0.97 }),
    line(cloth, INK, 5), loops,
  ].join("");
}

function galaMirror() {
  const outer = "M6,283L6,262L16,262L16,64L30,64L30,40L48,40L48,22L71,22L71,5L119,5L119,22L142,22L142,40L160,40L160,64L174,64L174,262L184,262L184,283Z";
  const crest = "M39,88L39,49L57,49L57,31L80,31L80,14L110,14L110,31L133,31L133,49L151,49L151,88Z";
  const glass = "M36,114L48,114L48,102L142,102L142,114L154,114L154,240L36,240Z";
  const strip = (x) => box(x, 76, 7, 176, NAVY.base, 2.4) + box(x + 1.2, 77.2, 2.2, 60, NAVY.light);
  return [
    shape(outer, GOLD.base), inside(outer, [
      line("M8,262L8,264L18,264L18,66L32,66L32,42L50,42L50,24L73,24L73,7L119,7", GOLD.light, 6), line("M182,284L6,284", GOLD.dark, 9), line("M172,262L172,66L158,64L158,42L140,40L140,24L117,22", GOLD.dark, 6), shape("M16,64L40,64L16,120Z", GOLD.light, 0, 'opacity=".7"'),
    ].join("")), line(outer, INK, 5), line("M16,262L174,262", INK, 3.4),
    shape(crest, NAVY.base), inside(crest, shape("M39,88L39,49L57,31L80,14L92,14L46,88Z", NAVY.light, 0, 'opacity=".55"')), line(crest, INK, 3.6),
    fan(95, 88, [69, 57, 47, 40], 14, 3), line("M36,90L154,90", INK, 3.6),
    strip(21.5), strip(161.5),
    line(glass, INK, 13), line(glass, GOLD.base, 6.6), line("M36,240L36,114L48,114L48,102L142,102", GOLD.light, 2.4), shape(glass, "#cfe6ea"),
    inside(glass, shape("M30,214L142,102L164,102L30,236Z", "#ffffff") + shape("M44,246L160,130L160,143L57,246Z", "#ffffff") + line("M36,103L156,103", "#a9ccd3", 6) + line("M37,100L37,242", "#a9ccd3", 5)), line(glass, INK, 3),
    box(26, 268, 138, 8, NAVY.base, 2.4), box(27.2, 269.2, 50, 2.6, NAVY.light),
    disc(95, 262, 15, GOLD.base, 4), disc(95, 262, 9, "#e0262e", 3), shape("M88,264A7.4,7.4 0 0 0 102,265A9,9 0 0 1 88,264Z", "#a8161f"), `<ellipse cx="92" cy="258.6" rx="3" ry="2" fill="#ff9d94" transform="rotate(-30 92 258.6)"/>`,
  ].join("");
}

function sunClock() {
  const C = 100, ray = (i) => {
    const a = i * 22.5, long = i % 2 === 0, tip = long ? 97 : 79, wide = long ? 9.5 : 8, neck = long ? 0.87 : 0.88;
    const side = (r, off) => { const [x, y] = polar(C, C, r, a), [dx, dy] = polar(0, 0, off, a + 90); return [x + dx, y + dy].map((v) => +v.toFixed(2)); };
    const d = poly([side(44, -6), side(tip * neck, -wide), side(tip, 0), side(tip * neck, wide), side(44, 6)]), lit = a > 200 || a < 45;
    const [bright, dim] = lit ? [GOLD.light, GOLD.base] : [GOLD.base, GOLD.dark], left = a < 135 || a > 315; // light from the top-left
    return shape(d, dim) + inside(d, shape(poly([side(40, 0), side(tip, 0), side(tip, left ? -14 : 14), side(40, left ? -14 : 14)]), bright)) + line(d, INK, 4);
  };
  const hand = (deg, length, width) => { const [x, y] = polar(C, C, length, deg); return line(`M${C},${C}L${x},${y}`, INK, width + 3.4) + line(`M${C},${C}L${x},${y}`, GOLD.base, width); };
  const dial = scallopless(C, 41);
  return [
    ...Array.from({ length: 16 }, (_, i) => i).sort((a, b) => (b % 2) - (a % 2)).map(ray),
    disc(C, C, 55, GOLD.base, 4.4), inside(scallopless(C, 53), shape(`M${polar(C, C, 60, 60)}A60,60 0 0 1 ${polar(C, C, 60, 235)}A74,74 0 0 0 ${polar(C, C, 60, 60)}Z`, GOLD.dark) + line(`M${polar(C, C, 50, -80)}A50,50 0 0 1 ${polar(C, C, 50, 10)}`, GOLD.light, 4.6)),
    disc(C, C, 42.5, NAVY.base, 4), inside(dial, shape(`M50,50L118,50L50,122Z`, NAVY.light, 0, 'opacity=".6"') + shape(`M${polar(C, C, 46, 70)}A46,46 0 0 1 ${polar(C, C, 46, 220)}A60,60 0 0 0 ${polar(C, C, 46, 70)}Z`, NAVY.dark)),
    ...Array.from({ length: 12 }, (_, i) => line(`M${polar(C, C, i % 3 ? 33 : 29, i * 30)}L${polar(C, C, 36, i * 30)}`, i % 3 ? GOLD.base : GOLD.light, i % 3 ? 3 : 4.4)),
    hand(302, 18, 5), hand(60, 27, 3.4), disc(C, C, 6, "#e0262e", 3), disc(98.4, 98, 1.6, "#ff9d94"),
  ].join("");
}
function scallopless(c, r) { return `M${c - r},${c}A${r},${r} 0 1 1 ${c + r},${c}A${r},${r} 0 1 1 ${c - r},${c}Z`; }

export const WALL = {
  tapecaria_elefante: () => picture(460, 296, tapestry),
  espelho_gala: () => picture(190, 287, galaMirror),
  relogio_sol: () => picture(200, 200, sunClock),
};
