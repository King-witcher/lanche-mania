// Farid: planetarium astronomer in his fifties, short curls greying at the temples, thin glasses, starry midnight shirt.
import { band, curls, dot, face, flat, INK, line, locks, shape } from "../rig.mjs"; import { LACES, shoe } from "../body.mjs"; import { TRUNK } from "../outfits.mjs";
const SKIN = { skin: "#dba471", shade: "#b97f4b" }, HAIR = "#3a302f", DARK = "#241c1c", LIGHT = "#6d5f5c", GREY = "#a9a5a6", NIGHT = "#2f4180", DEEP = "#22305f", STAR = "#f7e08a";
const star = (x, y, r = 4.4) => { const p = Array.from({ length: 10 }, (_, i) => { const a = (Math.PI * i) / 5 - Math.PI / 2, q = i % 2 ? r * 0.45 : r; return `${(x + Math.cos(a) * q).toFixed(1)},${(y + Math.sin(a) * q).toFixed(1)}`; }); return flat(`M${p.join("L")}Z`, STAR); };
const glasses = line("M151,117L184,119Q188,120 187,126L185,140Q184,145 179,145L156,142Q151,141 151,136Z", "#4a4f5c", 0.75) + line("M116,108L134,110Q137,111 137,115L136,130Q135,134 131,133L117,131Q114,130 114,126L113,112Q113,108 116,108Z", "#4a4f5c", 0.75) + line("M137,117Q144,112 151,120M187,124L206,128", "#4a4f5c", 0.75);
export const look = {
  height: 66, skin: SKIN,
  legs: { fill: "#77753f", shade: "#5a5930", width: 1, hem: true },
  shoe: shoe({ fill: "#8a5733", shade: "#653c20", sole: "#4a2c18", over: LACES }),
  sleeve: { to: 0.6, fill: NIGHT, shade: DEEP, grow: 7, over: (j, which) => band(j, 0.52, { grow: 7, w: 0.6 }) + (which === "near" ? star(j[0][0] + 2, j[0][1] + 14, 4) : star(j[0][0] - 8, j[0][1] + 16, 3.4)) },
  trunk: {
    frente: () => shape(TRUNK.frente(272), NIGHT, flat("M190,170H220V290H184Z", DEEP) + star(150, 206) + star(184, 214, 5) + star(148, 238, 4) + star(176, 246, 4.4) + star(152, 262, 3.4) + star(194, 262, 3.6) + star(186, 190, 3.2)) + line("M166,190L164,274", INK, 0.6) + dot(167.5, 212, 1.9, 1.9, "#dfe3ea") + dot(167, 234, 1.9, 1.9, "#dfe3ea") + dot(166.6, 256, 1.9, 1.9, "#dfe3ea")
      + shape("M154,172L166,190L152,196L145,180Z", NIGHT, "", 0.8) + shape("M190,170L166,190L184,198L197,180Z", NIGHT, "", 0.8),
    costas: () => shape(TRUNK.costas(276), NIGHT, flat("M178,170H212V290H170Z", DEEP) + star(146, 206) + star(174, 200, 4) + star(164, 228, 5) + star(140, 244, 4) + star(186, 246, 4) + star(162, 260, 3.6)) + shape("M142,174Q162,182 181,174L186,186Q162,196 138,186Z", NIGHT, "", 0.8),
  },
  head: {
    front: () => shape(curls([[212, 116], [214, 84], [234, 80], [243, 102], [240, 124], [227, 138], [212, 143]]), HAIR, flat("M226,60H270V160H226Z", DARK))
      + face({ ...SKIN, brow: DARK, browW: 1.6, brows: ["M116,99Q125,92 135,98", "M159,102Q172,93 187,105"], mouth: "M138,150Q147,156 156,150", over: glasses + line("M192,146Q196,152 193,158", SKIN.shade, 0.6) })
      + shape(curls([[196, 100], [206, 94], [214, 104], [213, 118], [207, 132], [198, 130], [194, 116]]), GREY, line("M203,102q5,6 1,12M205,118q-4,4 -3,9", "#7f7b7d", 0.6), 0.85)
      + shape(curls([[110, 106], [99, 90], [101, 66], [116, 46], [140, 32], [168, 24], [198, 27], [222, 42], [236, 64], [237, 88], [222, 101], [204, 101], [193, 86], [172, 78], [150, 76], [130, 81], [116, 91]]), HAIR, flat("M210,10C244,50 236,86 216,110H270V10Z", DARK) + dot(132, 56, 12, 5.6, LIGHT, -38) + dot(116, 74, 5.6, 3.4, LIGHT, -52) + locks([[164, 42, 14, 10], [204, 56, 14, 45], [146, 66, 11, -20], [182, 72, 12, 20]], DARK)),
    back: () => shape(curls([[104, 140], [90, 120], [87, 95], [94, 69], [111, 47], [136, 31], [165, 24], [194, 28], [217, 45], [230, 68], [232, 94], [222, 114], [206, 122], [196, 143], [174, 155], [148, 157], [124, 153]]), HAIR, flat("M204,10C236,60 224,106 176,134C146,146 112,142 84,122L90,190H250V10Z", DARK) + flat("M197,150C194,136 200,120 214,108L232,120L210,160Z", GREY) + flat("M76,108C92,112 104,128 108,160L70,160Z", GREY) + dot(118, 54, 14, 7, LIGHT, -38) + dot(102, 76, 6, 4, LIGHT, -50) + locks([[160, 48, 14, 10], [198, 72, 14, 50], [134, 84, 13, -20], [168, 104, 13, 20], [112, 114, 11, -40]], DARK) + locks([[196, 108, 12, 40], [146, 136, 12, 0]], "#151010")),
  },
};
