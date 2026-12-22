// The waiters' uniform, matched to Joana, Tião and Juninho: white shirt, brown vest, cream apron tied behind.
import { dot, flat, INK, limb, line, shape } from "./rig.mjs"; import { shoe } from "./body.mjs";
const SHIRT = "#fbf0e2", LINEN = "#d9c2a9", VEST = "#824d3a", COCOA = "#63392b", APRON = "#fbeedd", FOLD = "#dcc6ad", SOFT = "#7a5140";

/** The hem swings to the leading leg. */
function apron(pose) {
  const back = pose.startsWith("costas"), walk = pose.includes("passo");
  if (back) return shape(walk ? "M129,238L116,322Q150,338 207,328L199,238Z" : "M128,238L118,320Q160,340 209,324L199,238Z", APRON, flat("M206,262C204,300 192,322 166,340H224V262Z", FOLD) + line("M126,252Q162,262 202,251", SOFT, 0.55));
  const hem = walk ? "M136,238L120,322Q152,340 206,336L207,238Z" : "M136,238L126,322Q162,340 215,327L207,238Z";
  return bowSide + shape(hem, APRON, flat("M212,264C208,302 196,324 172,342H226V264Z", FOLD) + flat(walk ? "M172,274C164,290 154,300 142,308C158,304 172,292 180,280Z" : "M146,262Q152,274 166,280Q160,268 160,262Z", FOLD) + line("M134,252Q168,264 208,253", SOFT, 0.55));
}
/** The apron's bow: a sliver at the hip from the front, whole from behind. */
const bowSide = shape("M212,256L224,276L220,296Q231,297 238,290L230,266Z", APRON, flat("M226,262H242V300H232Z", FOLD), 0.85) + shape("M206,252C214,240 234,238 239,247C241,258 228,267 208,264Z", APRON, flat("M206,260L240,254V268H206Z", FOLD), 0.85);
const bowBack = shape("M146,252L124,284Q132,292 141,291L156,256Z", APRON, flat("M146,252L156,256L146,276L138,272Z", FOLD), 0.85) + shape("M148,254L156,293Q164,295 173,290L161,252Z", APRON, flat("M148,254L161,252L165,268L152,272Z", FOLD), 0.85)
  + shape("M150,248C140,234 126,234 124,243C123,256 128,264 134,264C142,264 148,258 150,248Z", APRON, flat("M126,258L150,246V266H126Z", FOLD), 0.85) + shape("M154,248C162,234 180,234 183,241C186,252 180,262 174,262C166,262 158,258 154,248Z", APRON, flat("M154,248L184,254V266H160Z", FOLD), 0.85)
  + shape("M146,242Q152,239 159,242L159,254Q152,257 146,254Z", APRON, "", 0.85);

const VEST_FRONT = "M148,177C139,184 136,198 135,216L133,243L153,254L159,247L173,259L208,245L206,216C206,199 204,185 196,176Q172,168 148,177Z";
const VEST_BACK = "M137,179C128,186 127,200 127,216L126,242Q160,254 200,243L195,216C195,199 193,186 184,177Q160,170 137,179Z";
/** `slim` narrows the trunk around its own axis; `neckwear` and `pocket` are what tells one waiter from another. */
const slimmed = (k, body) => (k === 1 ? body : `<g transform="translate(${(170 * (1 - k)).toFixed(2)} 0) scale(${k} 1)">${body}</g>`);

/** What every waiter wears. They serve standing, so nobody draws them on a chair. */
export const uniform = ({ skin, neckwear, neckwearBack = "", pocket = "", rolled = 0.74, slim = 1 }) => ({
  sits: false, skin,
  legs: { fill: "#513733", shade: "#3c2623", width: slim },
  shoe: shoe({ fill: "#8d5a42", shade: "#683d2c", sole: "#55301f", over: { frente: flat("M-34,14C-26,8 -18,10 -13,18C-20,24 -30,24 -36,20Z", "#a66f55") + line("M-22,8C-14,10 -9,17 -9,24", INK, 0.5) } }),
  sleeve: { to: rolled, fill: SHIRT, shade: LINEN, grow: 6, over: (j) => limb(j, SHIRT, LINEN, { from: rolled - 0.17, to: rolled, grow: 9, start: 1, end: 1.5 }) },
  skirt: (pose) => slimmed(slim, apron(pose)),
  trunk: {
    frente: () => slimmed(slim, shape(VEST_FRONT, VEST, flat("M200,200C200,226 190,240 172,246L176,262H216V196Z", COCOA) + flat("M150,166H193L168,206Z", SHIRT) + flat("M176,166H193L168,206Z", LINEN, 'opacity="0.6"') + line("M150,176L168,206L193,172M168,206L158,216L159,248", INK, 0.7)
      + dot(165, 217, 2.4, 2.4, INK) + dot(165, 230, 2.4, 2.4, INK) + dot(166, 243, 2.4, 2.4, INK)) + pocket + (pocket && flat("M174,218L191,217V224L174,225Z", VEST)) + line(pocket ? "M173,217L191,216V223L174,224Z" : "M178,209L193,208V215L179,216Z", INK, 0.6)
      + shape("M154,170L164,187L152,194L145,179Z", SHIRT, "", 0.75) + shape("M189,168L170,187L185,196L198,177Z", SHIRT, "", 0.75)) + neckwear,
    costas: () => neckwearBack + slimmed(slim, shape(VEST_BACK, VEST, flat("M182,186C186,214 174,232 146,240L150,260H210V186Z", COCOA)) + shape("M143,171Q162,180 182,170L184,180Q162,191 140,181Z", SHIRT, "", 0.8)),
  },
  over: { costas: () => slimmed(slim, bowBack) },
});

/** Bow tie around (168,184), and the tip of it that shows from behind. */
export const bowTie = (fill, shade) => shape("M166,182L152,174Q148,182 151,193L166,187Z", fill, flat("M150,186L166,184V194H150Z", shade), 0.8) + shape("M171,182L186,175Q190,184 187,195L171,188Z", fill, flat("M171,186L190,186V196H171Z", shade), 0.8) + shape("M164,180Q169,178 173,181L173,189Q168,191 164,189Z", fill, "", 0.8);
export const bowTieBack = (fill) => shape("M184,176L198,170Q202,178 198,188L184,184Z", fill, "", 0.8);
