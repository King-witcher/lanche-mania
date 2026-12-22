// Ivo: tall and thin waiter who does magic, dark wavy hair with a white streak, lively eyebrows, wine bow tie, a card in his vest pocket.
import { dot, face, flat, INK, line, napeAndEar, shape } from "../rig.mjs"; import { bowTie, bowTieBack, uniform } from "../uniform.mjs";
const SKIN = { skin: "#f3bd8c", shade: "#cf9163" }, HAIR = "#4d3126", DARK = "#33201a", LIGHT = "#80594a", STREAK = "#f7f1e8", ASH = "#cfc4bb", WINE = "#a32c49", PLUM = "#771c34";
/** The ace of diamonds, half out of the pocket. */
const card = `<g transform="translate(1 9) rotate(-8 181 200)">${shape("M173,187H188V214H173Z", "#fffdf8", "", 0.65)}${flat("M180.5,190L186,197.5L180.5,205L175,197.5Z", "#d8332f")}</g>`;
/** A leaner face than everybody else's. */
const narrow = (head) => `<g transform="translate(10.1 0) scale(0.94 1)">${head}</g>`;
export const look = {
  ...uniform({ skin: SKIN, neckwear: bowTie(WINE, PLUM), neckwearBack: bowTieBack(WINE), pocket: card, slim: 0.88 }),
  height: 68, bodyScale: 1.13, headScale: 0.96, armsOut: -4, armW: 0.86,
  head: {
    noNape: true,
    front: () => narrow(shape("M212,58C244,60 258,84 252,108C255,122 248,138 236,146C230,150 224,150 218,146L204,136Z", DARK)
      + face({ ...SKIN, blush: "#ee9274", brow: DARK, browW: 1.7, brows: ["M116,103Q125,99 134,106", "M160,98Q174,82 189,100"], mouth: "M138,150Q150,157 158,145", over: line("M191,138L197,135M191,143L197,144", "#b0714a", 0.65) + line("M161,153Q165,148 162,143", "#b0714a", 0.65) })
      + shape("M196,92C206,100 210,116 207,130C200,128 194,116 192,104Z", HAIR, "", 0.8)
      + shape("M110,108C96,98 90,80 98,64C100,44 120,30 140,32C152,16 182,10 204,20C228,22 246,42 248,62C258,78 256,98 244,112C236,106 224,108 214,116C206,112 202,102 200,92C190,88 184,78 170,76C158,74 150,82 138,80C126,82 120,92 118,100C116,106 114,110 110,108Z", HAIR, flat("M214,12C244,50 240,88 220,118H270V10Z", DARK) + dot(196, 34, 12, 5, LIGHT, 18)
        + flat("M118,100C116,84 122,66 138,54C148,46 160,40 176,40C166,48 158,58 152,80C142,78 124,84 118,100Z", STREAK) + line("M126,86C130,72 142,60 158,52", ASH, 0.8) + line("M118,100C116,84 122,66 138,54C148,46 160,40 176,40C166,48 158,58 152,80", INK, 0.55)
        + line("M168,76C172,58 186,50 204,54C220,58 226,72 224,88M190,86C192,74 204,70 214,78C220,86 218,98 214,110M206,32C222,34 234,46 238,62", DARK, 1.05))),
    back: () => narrow(napeAndEar(SKIN) + shape("M98,140C84,128 76,108 84,90C76,72 88,50 108,42C120,22 152,8 182,18C208,18 230,38 232,60C244,76 242,100 228,114C214,114 204,126 206,140C208,154 198,168 184,166C172,176 152,176 142,168C124,170 106,158 98,140Z", HAIR, flat("M204,14C238,60 222,110 178,142C150,152 114,150 86,128L92,190H250V10Z", DARK) + dot(120, 56, 14, 6, LIGHT, -36) + dot(104, 78, 6, 4, LIGHT, -50)
      + line("M200,30C166,26 132,44 124,72C120,88 108,94 96,92M212,46C182,42 154,58 146,86C140,106 124,112 104,110M222,66C198,64 178,76 168,102C160,122 140,130 116,130M226,90C206,92 194,104 188,122C182,140 164,148 140,148", "#25150f", 1.05)) + shape("M196,20C214,22 230,38 232,60C222,54 206,40 196,20Z", STREAK, "", 0.6)),
  },
};
