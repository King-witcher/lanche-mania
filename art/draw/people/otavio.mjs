// Otávio: big friendly vet, short brown curls receding a little, goatee, mint scrubs with a paw print, stethoscope, cat hair on the trousers.
import { band, curls, dot, face, flat, INK, line, locks, shape } from "../rig.mjs"; import { shoe } from "../body.mjs";
const SKIN = { skin: "#e3a878", shade: "#c0804f" }, HAIR = "#6b4530", DARK = "#4a2d1c", LIGHT = "#9a6d4f", MINT = "#a5dfc6", SAGE = "#7cc0a3", FUR = "#ef9a4a";
const paw = (x, y, k = 1) => dot(x, y + 3 * k, 5.4 * k, 4.4 * k, "#fffdf6") + [[-6, -2], [-2.2, -5.4], [2.4, -5.4], [6.2, -2]].map(([a, b]) => dot(x + a * k, y + b * k, 1.9 * k, 2.4 * k, "#fffdf6")).join("");
const tube = (d) => line(d, INK, 1.9) + line(d, "#8f97a5", 0.95);
const goatee = flat("M133,146C128,158 138,170 158,170C174,170 178,156 170,147C160,140 152,143 148,143C142,142 137,142 133,146Z", HAIR) + line("M133,146C128,158 138,170 158,170M176,164C178,156 174,150 170,147C160,140 152,143 148,143C142,142 137,142 133,146", DARK, 0.6) + flat("M138,150Q149,146 160,151Q158,160 148,160Q140,159 138,150Z", SKIN.skin);
/** Cat hairs: they follow the trousers in every pose. */
const HAIRS = { frente: { far: [146, 318], near: [184, 326] }, frente_passo_1: { far: [186, 296], near: [158, 330] }, frente_passo_2: { far: [130, 324], near: [206, 306] }, frente_sentado: { far: [78, 326], near: [124, 340] }, costas: { far: [132, 322], near: [176, 330] }, costas_passo_1: { far: [162, 306], near: [140, 324] }, costas_passo_2: { far: [116, 322], near: [194, 324] } };
const furOn = (which, pose) => { const [x, y] = HAIRS[pose][which]; return line(`M${x},${y}q3,-4 7,-3M${x + 10},${y + 9}q4,-1 5,-5M${x - 1},${y + 15}q4,1 6,-2`, FUR, 0.6); };
export const look = {
  height: 68, skin: SKIN, armsOut: 11, armW: 1.12, stance: 6,
  legs: { fill: "#8fd0b4", shade: "#6bb091", width: 1.14, hem: true }, legOver: furOn,
  shoe: shoe({ fill: "#fdfaf4", shade: "#d5d0d2", sole: "#e9e3dc", over: { frente: [[-24, 18], [-16, 15], [-19, 23], [-10, 21]].map(([x, y]) => dot(x, y, 1.5, 1.2, INK)).join("") } }),
  sleeve: { to: 0.56, fill: MINT, shade: SAGE, grow: 9, over: (j) => band(j, 0.47, { grow: 9, w: 0.6 }) },
  trunk: {
    frente: () => shape("M144,178C130,186 124,202 122,220C116,240 116,256 122,268Q144,286 172,286Q200,286 221,272C224,254 222,236 219,218C218,200 212,186 200,176Q172,168 144,178Z", MINT, flat("M196,170H230V290H176C200,270 206,230 196,170Z", SAGE) + flat("M152,168H192L172,204Z", SKIN.skin) + flat("M156,168H192L186,180Q168,184 158,177Z", SKIN.shade) + line("M121,262Q146,276 172,276Q200,276 222,264", SAGE, 0.8) + dot(134, 226, 9, 5, "#c8f0df", -66))
      + line("M150,172L172,205L194,171", INK, 1) + paw(142, 252, 1.35),
    costas: () => shape("M134,180C120,188 114,204 113,222C108,242 108,258 113,270Q136,288 162,288Q190,288 210,274C212,254 210,236 206,218C205,200 198,186 186,177Q160,170 134,180Z", MINT, flat("M184,170H220V296H164C190,270 196,230 184,170Z", SAGE) + line("M112,264Q138,278 162,278Q188,278 211,266", SAGE, 0.8)) + line("M142,176Q162,190 182,175", INK, 0.9),
  },
  over: {
    frente: () => tube("M150,176C142,196 144,214 156,226M196,175C204,194 196,216 182,226C172,232 162,230 156,226M158,227C158,236 160,240 162,246") + dot(163, 251, 8.6, 8.6, INK) + dot(163, 251, 6, 6, "#c3c9d3") + dot(161.6, 249.4, 2.6, 2.6, "#eef1f5"),
    costas: () => tube("M138,182C144,192 154,196 164,196C174,196 182,190 187,181"),
  },
  head: {
    front: () => shape(curls([[212, 112], [218, 86], [238, 80], [252, 102], [248, 126], [232, 142], [214, 146]]), DARK)
      + face({ ...SKIN, brow: DARK, browW: 1.5, under: goatee + flat("M120,150C130,164 180,172 206,148L200,176H110Z", SKIN.shade, 'opacity="0.35"'), mouth: "M141,151Q149,159 158,152", blushY: 146, brows: ["M117,100Q126,92 135,99", "M160,102Q173,93 188,107"] })
      + shape("M198,98C208,106 209,122 206,136C199,132 195,120 194,110Z", HAIR, "", 0.85)
      + shape(curls([[112, 96], [96, 84], [98, 58], [118, 38], [146, 24], [178, 17], [210, 24], [234, 44], [246, 70], [242, 98], [222, 110], [204, 106], [202, 88], [190, 72], [168, 66], [146, 66], [126, 76]]), HAIR, flat("M212,10C246,50 238,90 218,114H270V10Z", DARK) + dot(130, 52, 13, 6, LIGHT, -36) + dot(112, 70, 6, 3.6, LIGHT, -52) + locks([[170, 42, 14, 10], [212, 62, 14, 50], [150, 54, 9, -20], [226, 88, 10, 70]], DARK)),
    back: () => shape(curls([[102, 144], [85, 122], [80, 96], [88, 68], [108, 42], [138, 24], [170, 17], [202, 25], [226, 46], [238, 74], [236, 102], [222, 120], [206, 126], [200, 146], [176, 160], [148, 162], [122, 158]]), HAIR, flat("M206,10C238,60 224,108 178,136C146,148 112,144 84,124L90,190H254V10Z", DARK) + dot(120, 54, 14, 7, LIGHT, -38) + dot(102, 78, 6, 4, LIGHT, -50) + locks([[162, 48, 14, 10], [200, 72, 14, 50], [134, 86, 13, -20], [170, 104, 13, 20], [112, 116, 11, -40]], DARK) + locks([[200, 106, 12, 40], [146, 138, 12, 0]], "#331d10")),
  },
};
