// Letícia: long wavy black hair with straight bangs, all in black: satin bomber, t-shirt with a red heart, pleated skirt, boots. The color is in the friendship bracelets.
import { band, dot, face, flat, INK, line, shape } from "../rig.mjs"; import { shoe } from "../body.mjs"; import { skirtPath, TRUNK } from "../outfits.mjs";
const SKIN = { skin: "#fbd0a8", shade: "#e6a87c" }, HAIR = "#3a302f", DARK = "#241c1c", LIGHT = "#75686a";
// Cooler than the hair, and one tone per piece, so that black on black still reads.
const BLACK = "#45454d", DEEP = "#2f2f35", SHEEN = "#6d6d78", RIB = "#5a5a64", STRIPE = "#c9c9d2", TEE = "#26262b", SKIRT = "#38383f";
const strand = (d, w = 0.9) => line(d, DARK, w);
export const look = {
  height: 64, skin: SKIN, boots: true,
  legs: { fill: SKIN.skin, shade: SKIN.shade, width: 0.68 },
  shoe: shoe({ fill: "#3b3b42", shade: DEEP, sole: "#8b8b95", shaft: 15, over: { frente: line("M-9,-6Q-3,-2 -6,8", INK, 0.5), costas: line("M0,-10V12", INK, 0.5) } }),
  sleeve: { to: 0.74, fill: BLACK, shade: DEEP, grow: 5, over: (j) => band(j, 0.61, { grow: 5, w: 0.6 }) + band(j, 0.68, { grow: 2, w: 0.5, color: STRIPE }) },
  // Friendship bracelets, between the sleeve and the hand.
  wrist: (j) => [[0.86, "#4fb7b0"], [0.97, "#f4c542"]].map(([t, c]) => band(j, t, { w: 1.7, bulge: 1 }) + band(j, t, { w: 1, bulge: 1, color: c })).join(""),
  skirt: (pose) => {
    const sit = pose.endsWith("sentado"), back = pose.startsWith("costas");
    const d = sit ? "M190,264L118,263Q100,264 98,276L100,300Q112,316 134,320L186,315C204,311 211,298 208,276Z" : skirtPath(pose, 302, 240);
    const pleats = sit ? "M112,288L116,306M128,292L131,316M148,296L149,318M168,294L170,316" : back ? "M136,264L128,298M152,266L148,302M168,266L170,302M184,264L192,300" : "M146,266L138,296M162,268L158,302M178,268L180,304M194,266L202,300";
    return shape(d, SKIRT, flat(sit ? "M134,300H220V330H134Z" : "M192,200H240V340H186Z", TEE) + line(pleats, INK, 0.55));
  },
  trunk: {
    frente: () => shape(TRUNK.frente(266), BLACK, flat("M188,170H220V280H182Z", DEEP) + line("M142,196C139,212 139,226 140,238", SHEEN, 0.9) + flat("M152,170L190,170C184,196 180,224 180,256L150,256C147,226 148,196 152,170Z", TEE)
      + line("M152,170C147,196 146,226 149,256M190,170C184,196 180,224 181,256", INK, 0.75) + flat("M130,250Q168,266 212,250V290H130Z", RIB) + line("M134,250Q168,264 208,250", INK, 0.65) + line("M134,258Q168,272 210,258", STRIPE, 0.5))
      + shape("M163,221C155,213 153,205 159,203C162,202 164,205 165,207C167,204 170,203 173,205C177,209 172,216 163,221Z", "#e4433f", "", 0.55)
      + shape("M150,173Q170,188 192,171L195,180Q172,198 148,183Z", RIB, "", 0.7),
    costas: () => shape(TRUNK.costas(268), BLACK, flat("M178,170H210V280H172Z", DEEP) + line("M136,200C133,214 133,228 133,240", SHEEN, 0.9) + flat("M120,254Q160,268 202,254V290H120Z", RIB) + line("M125,254Q160,267 198,254", INK, 0.65) + line("M124,262Q160,275 200,262", STRIPE, 0.5))
      + shape("M145,174Q162,182 179,174L183,183Q162,193 141,183Z", RIB, "", 0.7),
  },
  head: {
    behind: () => shape("M106,60C92,84 86,104 94,124C100,142 84,152 82,172C80,192 98,196 94,214C90,226 82,230 78,232C88,244 108,246 120,234C132,232 138,226 142,218L206,222C212,240 226,252 246,250C262,250 274,240 278,230C268,230 262,222 264,210C268,194 280,186 276,166C272,150 258,146 264,126C268,108 262,56 236,40Z", DARK,
      line("M240,140C256,154 246,176 252,194C256,210 246,224 254,236M224,160C236,176 226,196 234,214C236,226 232,236 238,244M104,140C112,156 96,170 102,186C108,202 100,216 104,230", "#433a3c", 1)),
    front: () => face({ ...SKIN, lashes: true, brow: DARK, brows: ["M118,106Q126,100 134,104", "M161,109Q172,102 185,113"], mouth: "M137,147Q146,158 156,148" })
      + shape("M104,122C90,84 104,42 144,20C184,2 238,16 254,62C262,90 260,118 250,134C246,122 236,114 222,114C212,114 208,120 207,128C208,144 208,158 200,170C190,160 184,140 188,111C184,111 178,108 172,102L168,110C156,109 144,105 138,100L133,106C124,104 114,104 110,102C106,108 104,114 104,122Z", HAIR,
        flat("M206,8C240,40 244,84 224,112L246,140H280V0Z", DARK) + flat("M112,60C122,40 142,30 158,30C150,46 132,54 126,72C120,74 114,68 112,60Z", LIGHT) + dot(148, 62, 11, 5, LIGHT, -50)
        + strand("M172,34C160,56 160,80 170,98M196,34C188,58 188,86 192,108M150,72C146,82 142,92 138,98M126,80C120,88 116,94 112,100M214,44C222,68 220,92 210,112")),
    noNape: true,
back: () => shape("M92,72C98,32 138,8 176,12C214,16 242,48 242,86C242,104 234,114 238,128C242,144 250,152 244,168C238,182 226,184 224,198C222,210 228,216 236,218C226,232 206,232 194,222C188,238 176,250 158,250C162,244 160,238 156,234C146,252 126,262 104,256C112,250 112,244 108,238C96,244 82,240 74,230C86,226 88,218 84,206C78,192 64,184 70,166C74,152 88,150 86,134C82,114 86,92 92,72Z", HAIR,
      flat("M208,10C240,60 216,120 214,146C212,170 200,184 192,204C186,226 170,234 150,240L170,262H270V10Z", DARK) + dot(120, 58, 17, 8, LIGHT, -36) + dot(104, 80, 7, 4, LIGHT, -52)
      + strand("M152,40C126,76 118,104 128,132C136,152 112,168 116,190C120,208 134,212 126,234M184,46C168,86 158,112 170,140C180,164 152,178 156,200C158,214 164,220 158,232M208,72C204,106 192,126 200,148C206,166 188,180 190,202M104,112C98,134 108,146 98,160C90,174 100,190 98,206", 1.15)),
  },
};
