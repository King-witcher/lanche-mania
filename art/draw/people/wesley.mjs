// Wesley: waiter and futsal ace, bleached crop over shaved sides, slit eyebrow, tattooed forearms, yellow kerchief, futsal shoes.
import { dot, face, flat, INK, line, pointOn, shape } from "../rig.mjs"; import { shoe } from "../body.mjs"; import { uniform } from "../uniform.mjs";
const SKIN = { skin: "#c58653", shade: "#9f6336" }, HAIR = "#f3d27c", GOLD = "#dcae55", DARK = "#a87a30", LIGHT = "#fff0bd", STUBBLE = "#6f4a33", FADE = "#8f6040", YELLOW = "#fbd034", AMBER = "#d9a01c", INKED = "#212d3f", BLUE = "#3a72c4", NAVY = "#274f92";
/** Tattoos on the bare forearm: marks across it at `t`, `a` is half its width. */
const across = (j, t, w, k = 0.8) => { const { x, y, w: q, tx, ty } = pointOn(j, t), a = ((q - 3) / 2) * k; return line(`M${(x - ty * a).toFixed(1)},${(y + tx * a).toFixed(1)}L${(x + ty * a).toFixed(1)},${(y - tx * a).toFixed(1)}`, INKED, w); };
const diamond = (j, t, r) => { const { x, y } = pointOn(j, t); return flat(`M${x},${y - r}L${x + r * 0.8},${y}L${x},${y + r}L${x - r * 0.8},${y}Z`, INKED); };
const tattoos = (j, which) => (which === "near" ? across(j, 0.68, 1.9) + diamond(j, 0.92, 7) : diamond(j, 0.76, 5.5) + across(j, 0.96, 1.7));
const kerchief = shape("M166,190L154,208Q160,214 167,212L172,192Z", YELLOW, flat("M160,206L172,190V214H160Z", AMBER), 0.8) + shape("M170,190L174,212Q182,212 187,205L176,188Z", YELLOW, flat("M178,192H190V214H180Z", AMBER), 0.8)
  + shape("M148,175Q168,188 194,172L197,181Q172,200 147,185Z", YELLOW, flat("M172,190L198,172V200H172Z", AMBER), 0.8) + shape("M163,184Q170,181 177,184L176,194Q170,197 164,194Z", YELLOW, "", 0.8);
const stud = (x, y) => dot(x, y, 6.4, 6.4, INK) + dot(x, y, 4.2, 4.2, "#e4f7ff") + dot(x - 1.2, y - 1.3, 1.6, 1.6, "#fff");
const base = uniform({ skin: SKIN, neckwear: kerchief, neckwearBack: shape("M182,176L196,172Q206,182 209,194Q198,198 190,192L182,186Z", YELLOW, flat("M184,186L212,186V200H184Z", AMBER), 0.8), rolled: 0.56 });
export const look = {
  ...base, height: 66, wrist: tattoos,
  shoe: shoe({ fill: BLUE, shade: NAVY, sole: "#d99a55", over: { frente: flat("M-38,14C-28,8 -20,12 -16,24L-24,34H-40Z", "#fdf8ee") + line("M-24,9C-17,13 -15,19 -15,25", INK, 0.5) + line("M-15,8Q-9,7 -6,12M-9,3Q-3,2 0,7", "#fdf8ee", 0.8), costas: line("M4,4Q10,12 22,12", "#fdf8ee", 0.9) } }),
  head: {
    front: () => shape("M192,42C230,42 250,72 248,106C246,126 236,140 224,147L204,140L186,92Z", STUBBLE, flat("M190,110C212,102 236,108 252,116V150H190Z", FADE))
      + face({ ...SKIN, blush: "#d9694a", brow: INK, browW: 1.5, brows: ["M117,103Q125,96 135,102", "M160,105Q172,95 188,107"], mouth: "M138,147Q149,158 158,144", over: line("M181,95L177,108", SKIN.skin, 0.95) + flat("M192,84L226,56L233,117C222,111 210,114 204,122L203,134C196,126 193,112 192,100Z", STUBBLE) + flat("M192,106Q212,100 233,108V118C222,111 210,114 204,122L203,134C196,126 193,116 192,106Z", FADE) + line("M193,92C193,112 196,126 203,134", INK, 0.5) })
      + stud(213, 157)
      + shape("M110,99C104,89 102,79 104,70L95,72C95,58 102,46 112,40L106,35C116,23 134,17 148,19L151,11C168,7 188,9 201,19L208,14C222,22 231,37 230,53C226,65 214,72 203,79C198,83 195,88 194,95C186,92 182,86 180,79C176,88 168,93 159,95C160,88 158,84 155,79C148,88 138,93 128,94C129,88 127,85 125,81C120,90 116,95 110,99Z", HAIR, flat("M212,8C226,36 214,60 192,72C176,80 160,84 150,98H240V8Z", GOLD) + flat("M108,62C112,46 126,36 146,34C136,44 124,50 119,66C115,69 109,67 108,62Z", LIGHT)
        + line("M190,24C164,30 140,48 127,80M212,30C188,38 166,56 157,80M224,46C206,50 188,62 181,78", DARK, 0.9)),
    back: () => shape("M98,134C84,116 78,88 90,64L226,60C238,84 238,104 226,120C212,118 202,130 204,143C194,156 172,164 148,162C124,160 106,150 98,134Z", STUBBLE, flat("M80,112C116,130 180,130 236,96V170H80Z", FADE) + flat("M92,138C120,152 176,150 204,128V170H92Z", SKIN.shade) + flat("M212,60C230,84 218,116 186,136L200,150H240V60Z", INK, 'opacity="0.16"'))
      + shape("M92,86C83,76 83,61 91,51L85,48C93,34 107,25 121,24L122,15C138,8 156,8 169,14L178,8C196,12 211,24 218,38L227,39C233,53 231,69 224,82C217,82 211,80 206,77C204,87 198,95 189,99C188,91 184,85 178,80C174,92 166,100 155,104C154,94 150,87 144,82C138,92 130,98 119,100C120,92 118,86 114,80C106,85 99,87 92,86Z", HAIR, flat("M200,10C222,40 208,70 176,82L150,108H240V10Z", GOLD) + flat("M98,60C102,46 114,38 132,38C124,47 113,53 110,66C106,70 99,67 98,60Z", LIGHT)
        + line("M178,34C156,30 126,50 116,78M184,38C164,44 148,62 146,80M192,40C190,56 184,70 179,79M200,38C210,48 212,62 207,75", DARK, 0.9)) + stud(212, 153),
  },
};
