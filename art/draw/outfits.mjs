// Shapes that several outfits share, in rig.mjs's design space.
/** Trunk with its hem at `y`; `out` widens it. */
export const TRUNK = {
  frente: (y = 270, out = 0) => `M148,177C${139 - out},184 ${136 - out},198 ${135 - out},216L${133 - out},${y - 8}Q150,${y + 4} 172,${y + 4}Q192,${y + 3} ${208 + out},${y - 2}L${206 + out},216C${206 + out},199 ${204 + out},185 196,176Q172,168 148,177Z`,
  costas: (y = 274, out = 0) => `M137,179C${128 - out},186 ${127 - out},200 ${127 - out},216L${124 - out},${y - 4}Q160,${y + 7} ${198 + out},${y}L${195 + out},216C${195 + out},199 ${193 + out},186 184,177Q160,170 137,179Z`,
};
/** Flared skirt down to `y`, from the waist at `top`. */
export const skirtPath = (pose, y = 318, top = 232) => {
  if (pose === "frente_sentado") return `M190,264L128,264C100,261 84,267 79,281L77,${y + 4}Q100,${y + 17} 128,${y + 17}L150,${y + 11}L152,320L186,315C204,311 211,298 208,276Z`;
  const back = pose.startsWith("costas"), walk = pose.includes("passo") ? 5 : 0;
  return back ? `M131,${top}C128,262 ${122 - walk},288 ${116 - walk},${y - 6}Q136,${y + 7} 162,${y + 7}Q188,${y + 6} ${208 + walk},${y - 6}C${202 + walk},288 197,262 194,${top}Z`
    : `M139,${top}C136,262 ${129 - walk},288 ${123 - walk},${y - 8}Q142,${y + 5} 168,${y + 7}Q196,${y + 7} ${219 + walk},${y - 5}C${213 + walk},288 208,262 205,${top}Z`;
};
