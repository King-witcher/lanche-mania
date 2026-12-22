// Bianca: blue shoulder-length curls, beauty mark, black lipstick, and gothic clothes sewn by herself: blazer, silver chains, leg warmers. No purple.
import { band, curls, dot, face, flat, INK, limb, line, locks, POSES, shape } from "../rig.mjs"; import { shoe, LACES } from "../body.mjs"; import { skirtPath, TRUNK } from "../outfits.mjs";
const SKIN = { skin: "#d99c68", shade: "#b97645" }, HAIR = "#3f87d6", DARK = "#2a5da8", LIGHT = "#93c8f7", BLACK = "#3f3f45", DEEP = "#2b2b30", SATIN = "#5d5d66", KNIT = "#55555d", RIB = "#8b8b95", LACE = "#77777f", SILVER = "#e3e7ee";
const BACK = [[100, 104], [250, 100], [262, 134], [254, 166], [228, 186], [198, 186], [168, 182], [138, 184], [110, 180], [90, 160], [86, 132]];
const FRONT = [[104, 124], [91, 96], [94, 62], [120, 36], [156, 20], [196, 20], [230, 40], [248, 72], [246, 106], [218, 122], [204, 102], [182, 88], [156, 88], [134, 90], [118, 98], [110, 110]];
/** Silver links along a path. */
const chain = (d, w = 1.05) => line(d, INK, w + 0.62) + line(d, SILVER, w * 0.4) + line(d, SILVER, w, 'stroke-dasharray="0.6 8.2"');
export const look = {
  height: 65, skin: SKIN,
  boots: true,
  legs: { fill: SKIN.skin, shade: SKIN.shade, width: 0.7 },
  shoe: shoe({ fill: "#38383e", shade: DEEP, sole: SATIN, shaft: 12, thick: 3, over: { frente: LACES.frente + line("M-8,-4Q-2,-6 4,-2", INK, 0.55), costas: LACES.costas } }),
  // Leg warmers: loose knit from under the knee, bunched up over the boot.
  legOver: (which, pose) => {
    const flare = [0.78, 0.94, 1.12], joints = POSES[pose].legs[which].map(([x, y, w], i) => [x, y, w * flare[i]]);
    const from = pose.endsWith("sentado") ? 0.34 : 0.56, opts = { from, to: 0.99, grow: 6, start: 2, end: 3 }, at = (share) => from + (0.99 - from) * share;
    const cuffs = [0.13, 0.9].map((t) => band(joints, at(t), { grow: 6, color: RIB, w: 0.8, bulge: 2.4 })), folds = [0.38, 0.64].map((t) => band(joints, at(t), { grow: -6, color: DEEP, w: 0.62, bulge: 4 }));
    return limb(joints, KNIT, BLACK, opts, [...cuffs, ...folds].join(""));
  },
  sleeve: { to: 0.95, fill: BLACK, shade: DEEP, grow: 5, cuff: { t: 0.86, color: SATIN, w: 0.8 } },
  skirt: (pose) => {
    const sit = pose.endsWith("sentado"), back = pose.startsWith("costas");
    const d = sit ? "M190,264L118,263Q100,264 98,276L100,300Q112,316 134,320L186,315C204,311 211,298 208,276Z" : skirtPath(pose, 298, 240);
    const folds = sit ? "M112,288L116,306M128,292L131,316M148,296L149,318M168,294L170,316" : back ? "M136,262L128,296M152,264L148,300M168,264L170,300M184,262L192,298" : "M146,264L138,294M162,266L158,300M178,266L180,302M194,264L202,298";
    const swag = sit ? "M112,282Q134,304 160,286Q178,302 200,284" : back ? "M127,268Q146,292 164,272Q182,292 200,268" : "M131,268Q150,294 170,274Q190,294 211,268";
    return shape(d, DEEP, flat(sit ? "M150,300H220V330H140Z" : "M192,200H240V340H186Z", "#202024") + line(folds, SATIN, 0.6)) + chain(swag);
  },
  trunk: {
    // The blazer, open over a black lace top.
    frente: () => shape(TRUNK.frente(264), BLACK, flat("M188,170H220V280H182Z", DEEP)
      + flat("M150,170L192,170C186,198 178,214 172,232L166,232C156,214 150,196 150,170Z", "#232327") + line(curls([[151, 184], [157, 194], [166, 199], [176, 197], [184, 188], [190, 180]], 0.6, false), LACE, 0.6)
      + line("M169,232C168,246 166,256 162,270", INK, 0.75))
      + shape("M149,174C147,196 156,216 168,234L152,217L140,208L147,199L137,187Z", SATIN, "", 0.65) + shape("M194,174C190,196 180,216 169,234L187,217L200,207L193,199L205,187Z", SATIN, "", 0.65)
      + dot(172, 244, 3, 3, SILVER) + chain("M190,214Q200,236 176,246", 0.85),
    costas: () => shape(TRUNK.costas(268), BLACK, flat("M172,170H210V282H166Z", DEEP) + line("M160,180C158,210 159,240 158,272", INK, 0.6) + line("M130,240Q160,250 194,240", SATIN, 0.7)) + chain("M142,240Q160,260 180,240", 0.85),
  },
  over: {
    frente: () => shape("M153,170Q170,182 188,170L188,179Q170,191 154,179Z", DEEP, "", 0.7) + shape("M168,182a8,8 0 1 0 9,9a7,7 0 0 1 -9,-9Z", SILVER, "", 0.6),
    costas: () => shape("M145,174Q162,182 181,174L187,185Q163,196 139,185Z", SATIN, "", 0.65),
  },
  head: {
    behind: () => shape(curls(BACK), DARK, locks([[108, 160, 11, -30], [242, 150, 13, 30], [224, 176, 11, 10]], "#1f4684")),
    front: () => face({ ...SKIN, lashes: true, brow: "#2b4f86", mouthColor: "#17171a", mouth: "M138,148Q146,156 156,149", over: flat("M136,147Q142.5,143.5 147,147.5Q151.5,143.5 158,147.5Q149,160 136,147Z", "#2c2c31") + dot(151, 151.5, 2.4, 1.1, "#85858f") + dot(170, 156, 2.7, 2.7, INK) })
      + shape(curls(FRONT), HAIR, flat("M214,20C250,50 246,96 226,126L270,130V10Z", DARK) + dot(130, 54, 16, 8, LIGHT, -36) + dot(114, 76, 7, 4, LIGHT, -50) + locks([[172, 46, 15, 10], [214, 62, 14, 50], [152, 72, 12, -20], [190, 82, 12, 20], [116, 98, 10, -40]], DARK) + locks([[232, 96, 12, 80], [222, 40, 9, 40]], "#1f4684")),
    noNape: true,
back: () => shape(curls([[108, 178], [87, 150], [84, 112], [92, 74], [120, 42], [156, 23], [194, 24], [224, 48], [238, 84], [238, 124], [226, 158], [198, 182], [166, 188], [136, 188]]), HAIR, flat("M206,10C236,60 226,130 180,156C150,170 110,164 78,142L90,220H270V10Z", DARK) + dot(124, 58, 17, 8, LIGHT, -36) + dot(106, 82, 7, 4, LIGHT, -50) + locks([[166, 54, 15, 10], [200, 82, 15, 50], [138, 92, 14, -20], [172, 112, 14, 20], [110, 122, 12, -40], [146, 142, 13, 0]], DARK) + locks([[206, 130, 13, 40], [122, 168, 13, -10], [164, 172, 13, 0], [202, 162, 11, 30]], "#1f4684")),
  },
};
