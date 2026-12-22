// Zuleide: retired truck driver, short spiky silver hair, brown leather jacket with a wool collar, turquoise blouse, cowboy boots.
import { band, curls, dot, face, flat, INK, line, shape } from "../rig.mjs"; import { shoe } from "../body.mjs"; import { TRUNK } from "../outfits.mjs";
const SKIN = { skin: "#f0b888", shade: "#cf8f5c" }, HAIR = "#d3d0d6", DARK = "#a29da9", LIGHT = "#f7f5f8", LEATHER = "#95592f", BARK = "#6f3f1f", WOOL = "#fbf0d8", CREAM = "#dfcba3", TEAL = "#46bdb4", PINE = "#2f938c";
const stitch = line("M-17,-34Q-4,-24 0,-34Q4,-24 16,-34M-10,-20Q-2,-12 6,-20", "#f3cf8a", 0.55);
export const look = {
  height: 63, skin: SKIN, boots: "tall", armW: 1.05,
  legs: { fill: "#5578ab", shade: "#3f5d89", width: 0.96 },
  shoe: shoe({ fill: "#cf8a45", shade: "#a56628", sole: "#5a3319", shaft: 42, over: { frente: stitch, costas: stitch } }),
  sleeve: { to: 1, fill: LEATHER, shade: BARK, grow: 3, over: (j) => band(j, 0.86, { grow: 3, w: 0.65 }) },
  trunk: {
    frente: () => shape(TRUNK.frente(264, 3), LEATHER, flat("M190,170H224V280H184Z", BARK) + flat("M156,168H188L180,276H152Z", TEAL) + flat("M172,168H190L182,276H170Z", PINE)
      + line("M154,186C150,214 150,240 152,274M190,186C184,210 180,240 180,276", INK, 0.8) + line("M157,206L176,208M156,226L175,228M155,246L175,248", PINE, 0.7) + line("M188,236L202,233V248", INK, 0.6))
      + line("M133,254Q150,264 153,264M180,266Q196,264 210,258", INK, 0.6),
    costas: () => shape(TRUNK.costas(268, 3), LEATHER, flat("M178,170H214V290H172Z", BARK) + line("M130,214Q160,224 192,214M162,220V272M126,258Q160,270 198,258", INK, 0.65)),
  },
  over: {
    frente: () => shape(curls([[146, 190], [142, 178], [150, 170], [156, 176], [158, 190], [160, 206], [152, 210], [146, 202]]), WOOL, "", 0.85) + shape(curls([[188, 176], [196, 170], [204, 180], [202, 194], [194, 204], [184, 210], [180, 200], [184, 188]]), WOOL, flat("M196,164H214V214H190Z", CREAM), 0.85),
    costas: () => shape(curls([[134, 184], [140, 173], [154, 172], [168, 172], [182, 173], [190, 184], [184, 195], [170, 199], [154, 199], [140, 195]]), WOOL, flat("M172,166H200V206H164Z", CREAM), 0.85),
  },
  head: {
    behind: () => shape("M214,66L262,80L250,98L266,112L248,122L254,140L234,142L228,156L208,150Z", DARK),
    front: () => face({ ...SKIN, lashes: true, brow: "#8d8894", mouth: "M136,146Q147,160 159,146", over: line("M190,142Q196,146 195,152M187,147Q191,151 189,156", SKIN.shade, 0.55) + line("M160,149Q163,152 161,156", SKIN.shade, 0.55) })
      + shape("M106,120L98,108L88,106L96,92L84,80L98,72L92,54L110,54L112,36L128,42L140,18L156,32L176,8L188,28L212,14L214,36L236,34L232,52L252,60L242,74L258,88L244,98L248,114L232,112L222,118L212,116L206,132L198,112L192,94L180,102L172,84L160,98L150,82L140,98L130,88L122,102L114,100Z", HAIR, flat("M208,8C236,50 236,86 212,130H270V0Z", DARK) + flat("M112,76L104,64L124,60L120,48L140,50L128,66Z", LIGHT) + line("M156,32L158,52M188,28L184,48M214,36L204,54M232,56L216,68M240,78L222,84M150,82L148,70M172,84L172,70M192,94L194,78", DARK, 0.9) + line("M232,56L220,66M240,78L226,84", "#827c8a", 0.9))
      + dot(214, 160, 6.6, 6.6, INK) + dot(214, 160, 4.2, 4.2, TEAL),
    back: () => shape("M98,140L84,136L88,120L72,112L84,98L70,84L88,76L82,58L102,56L102,38L122,40L132,18L150,30L172,8L184,28L208,16L212,38L232,38L228,58L246,68L236,82L248,98L234,106L236,120L220,120L210,126L206,142L194,138L190,156L176,148L166,164L156,152L142,164L134,150L118,158L114,144Z", HAIR, flat("M204,8C236,56 222,104 172,130C142,142 110,138 84,120L90,180H260V0Z", DARK) + flat("M108,76L98,66L116,60L114,48L134,52L122,68Z", LIGHT) + line("M150,30L154,50M184,28L180,50M122,40L130,58M212,38L200,58M96,98L112,100M104,120L118,114M140,86L132,104M166,78L160,98M192,90L182,108M150,120L144,136M176,122L172,138", DARK, 0.95) + line("M196,112L190,126M222,92L208,98M222,72L208,80", "#827c8a", 0.95)) + dot(208, 154, 5.6, 5.6, INK) + dot(208, 154, 3.4, 3.4, TEAL),
  },
};
