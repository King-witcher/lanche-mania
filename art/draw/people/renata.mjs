// Renata: seven months pregnant, long box braids tied to the side, pencil behind the ear, terracotta dress, open linen shirt.
import { band, dot, face, flat, INK, limb, line, pointOn, shape } from "../rig.mjs"; import { shoe } from "../body.mjs"; import { skirtPath } from "../outfits.mjs";
const SKIN = { skin: "#93592f", shade: "#74421f" }, HAIR = "#43332f", DARK = "#2a1d1b", LIGHT = "#7d645b", DRESS = "#dd7745", RUST = "#b9582e", LINEN = "#f8ecd4", SAND = "#dcc9a6", GOLD = "#f0b83c";
/** A box braid: a rope with little chevrons along it. */
const braid = (joints) => limb(joints, HAIR, null, { start: 2, end: 3 }) + [0.12, 0.26, 0.4, 0.54, 0.68, 0.82].map((t) => { const { x, y, w, tx, ty } = pointOn(joints, t), a = w * 0.32; return line(`M${x - ty * a},${y + tx * a}L${x + tx * 4},${y + ty * 4}L${x + ty * a},${y - tx * a}`, LIGHT, 0.5); }).join("");
/** The dress goes on below the belly, so only its left side has an outline. */
const openShape = (pose, d, inside) => `<g>${flat(d, DRESS)}<clipPath id="belly-${pose}"><path d="${d}"/></clipPath><g clip-path="url(#belly-${pose})">${inside}</g>${line("M150,177C142,186 138,198 134,210C122,222 116,240 122,256C130,272 150,279 168,277", INK)}</g>`;
const TIE = (x, y) => shape(`M${x - 12},${y - 5}Q${x},${y - 11} ${x + 12},${y - 4}L${x + 11},${y + 7}Q${x},${y + 1} ${x - 12},${y + 7}Z`, GOLD, "", 0.75);
export const look = {
  height: 66, skin: SKIN,
  legs: { fill: SKIN.skin, shade: SKIN.shade, width: 0.7 },
  shoe: shoe({ fill: SKIN.skin, shade: SKIN.shade, sole: "#c89058", over: { frente: line("M-27,14Q-16,12 -8,24", INK, 2.3) + line("M-27,14Q-16,12 -8,24", "#e0a868", 1.4) + line("M-15,3Q2,10 18,2", INK, 1.9) + line("M-15,3Q2,10 18,2", "#d9a266", 1.1), costas: line("M-16,5Q0,11 16,3M16,3Q24,10 30,14", INK, 2) + line("M-16,5Q0,11 16,3M16,3Q24,10 30,14", "#d9a266", 1.1) } }),
  sleeve: { to: 0.72, fill: LINEN, shade: SAND, grow: 6, over: (j) => band(j, 0.63, { grow: 6, w: 0.6 }) },
  skirt: (pose) => {
    const sit = pose.endsWith("sentado"), back = pose.startsWith("costas");
    return shape(skirtPath(pose, sit ? 314 : 322, 226), DRESS, flat(sit ? "M150,300H220V340H140Z" : "M192,200H240V360H186Z", RUST) + line(sit ? "M104,330C104,310 108,298 116,290" : back ? "M146,250L138,322M178,250L184,324" : "M150,268L142,320M178,270L182,324", RUST, 1.1));
  },
  trunk: {
    // The belly points where she looks: bottom-left.
    frente: (pose) => openShape(pose, "M150,177C142,186 138,198 134,210C122,222 116,240 122,256C130,274 156,280 176,276L208,268L206,216C206,199 204,185 196,176Q172,168 150,177Z", flat("M124,250C140,270 170,270 192,250L214,240V290H120Z", RUST) + flat("M156,170H190L186,184Q170,194 158,184Z", SKIN.skin) + line("M155,170Q158,186 171,189Q184,188 190,170", INK, 0.75) + dot(138, 224, 9, 5, "#f2a074", -52) + line("M140,208Q160,220 186,212", RUST, 1)),
    costas: () => shape("M137,179C128,186 127,200 127,216L120,272Q138,282 160,280Q184,282 204,270L195,216C195,199 193,186 184,177Q160,170 137,179Z", LINEN, flat("M180,170H214V290H172Z", SAND) + line("M160,186V272", SAND, 1)) + shape("M142,174Q162,182 181,174L186,186Q162,196 138,186Z", LINEN, "", 0.7),
  },
  over: {
    frente: () => shape("M186,174C200,178 206,196 206,216L212,280Q200,286 188,284C190,250 190,210 180,182Z", LINEN, flat("M200,170H220V290H204Z", SAND)) + shape("M150,176C140,184 137,196 136,212L132,222C132,206 136,190 142,182Z", LINEN, "", 0.8),
    costas: () => "",
  },
  head: {
    behind: () => braid([[250, 148, 15], [264, 184, 15], [266, 226, 14], [260, 264, 11]]) + braid([[243, 148, 15], [250, 190, 15], [250, 234, 14], [242, 272, 11]]) + braid([[236, 150, 14], [236, 190, 15], [235, 228, 13], [228, 256, 10]]),
    front: () => shape("M224,130C240,124 258,130 260,142C258,156 240,160 228,156Z", HAIR)
      + face({ ...SKIN, blush: "#c4553a", lashes: true, brow: DARK, brows: ["M118,101Q126,95 135,102", "M160,99Q173,88 188,103"], mouth: "M138,148Q150,157 158,144", over: "" })
      + shape("M106,114C94,78 106,42 146,22C186,4 236,20 250,62C258,90 254,116 244,132C236,118 222,112 212,118L205,132C200,122 199,108 190,96C178,80 158,76 142,82C126,88 112,98 106,114Z", HAIR, flat("M212,14C240,50 240,90 226,116L250,140H270V10Z", DARK) + dot(130, 56, 14, 6, LIGHT, -36) + dot(114, 78, 6, 3.6, LIGHT, -52)
        + line("M118,92C132,58 170,40 214,60C236,72 244,96 242,126M138,82C152,58 182,50 212,72C230,86 236,104 236,122M160,78C176,64 198,68 212,86C224,100 228,110 228,118M112,74C130,40 170,24 210,36", DARK, 0.95) + line("M126,86l6,4M134,68l6,5M150,54l5,6M170,46l3,7M194,48l1,7M214,60l-3,7", LIGHT, 0.5))
      + dot(213, 160, 8.2, 8.2, INK) + dot(213, 160, 5.6, 5.6, GOLD) + dot(213, 160, 2.2, 2.2, INK)
      + `<g transform="translate(38 -2) rotate(-26 214 112) scale(0.9)">${shape("M178,108H238V117H178L168,112.5Z", "#f4c23d", flat("M178,113H238V120H178Z", "#d79a22") + flat("M160,100H179V120H160Z", "#f3d7a8") + flat("M160,100H172V120H160Z", INK) + flat("M228,100H240V120H228Z", "#e8788a"), 0.75)}</g>` + TIE(249, 149),
    back: () => braid([[100, 154, 15], [92, 190, 15], [96, 226, 14], [102, 258, 11]]) + braid([[112, 156, 15], [108, 194, 15], [112, 234, 14], [118, 268, 11]]) + braid([[122, 156, 14], [124, 192, 14], [130, 224, 13], [134, 250, 10]])
      + shape("M94,140C78,118 78,84 92,56C108,24 146,8 180,14C216,20 240,52 240,90C240,108 232,122 222,128C210,120 200,132 202,146C196,160 172,168 146,166C122,164 104,156 94,140Z", HAIR, flat("M208,14C234,60 222,120 176,142C146,152 116,150 90,136L100,180H250V10Z", DARK) + dot(122, 52, 16, 7, LIGHT, -36) + dot(106, 74, 7, 4, LIGHT, -52)
        + line("M108,150C98,110 118,62 160,36M112,150C120,110 146,76 196,52M116,152C140,122 178,102 226,96M118,156C150,146 180,138 214,126", "#160e0d", 0.95)) + TIE(108, 156),
  },
};
