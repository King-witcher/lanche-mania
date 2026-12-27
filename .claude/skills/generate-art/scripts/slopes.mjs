// How far a drawing is from the 2:1 grid: the slope of its outline (0.5 is right) on the four edges of a box.
// usage: node slopes.mjs [--wide] piece.png ...   (--wide: 2 × 1 tiles). A round, gabled or cluttered edge gives a low share: ignore it.
import { readPng, trim } from "./png.mjs";

const args = process.argv.slice(2), wide = args.includes("--wide");
/** The line most columns agree on. */
function slope(ys, from, to) {
  let best = { votes: 0, slope: 0 };
  for (let i = from; i < to; i += 3)
    for (let j = i + ((to - from) >> 1); j < to; j += 3) {
      const m = (ys[j] - ys[i]) / (j - i);
      if (Math.abs(m) < 0.25 || Math.abs(m) > 0.8) continue;
      let votes = 0;
      for (let x = from; x < to; x++) if (Math.abs(ys[i] + m * (x - i) - ys[x]) < 1.5) votes++;
      if (votes > best.votes) best = { votes, slope: Math.abs(m) };
    }
  const share = best.votes / (to - from);
  return `${best.slope.toFixed(3)} (${Math.round(share * 100)}%)${share > 0.6 && Math.abs(best.slope - 0.5) > 0.015 ? " TORTA" : ""}`;
}
for (const file of args.filter((a) => a !== "--wide")) {
  const { w, h, data } = trim(readPng(file)), top = [], bottom = [];
  for (let x = 0; x < w; x++) {
    let y = 0; while (y < h && data[(y * w + x) * 4 + 3] < 128) y++; top.push(y);
    y = h - 1; while (y > 0 && data[(y * w + x) * 4 + 3] < 128) y--; bottom.push(y);
  }
  const edge = Math.round(w * 0.04), back = Math.round(w / (wide ? 3 : 2)), front = Math.round(w * (wide ? 2 / 3 : 0.5));
  console.log(file.split("/").pop(), "| trás", slope(top, edge, back - edge), slope(top, back + edge, w - edge), "| base", slope(bottom, edge, front - edge), slope(bottom, front + edge, w - edge));
}
