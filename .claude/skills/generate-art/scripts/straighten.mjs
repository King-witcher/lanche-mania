// Fixes the perspective of generated boxes (buildings, furniture): the generator misses the 2:1 slope.
// const t = trim(readPng(file)); const fixed = straighten(t, groundEdges(t));
/** Ground edges by voting: the line most columns' lowest pixels agree on (ignores pots, steps and awnings). */
export function groundEdges(t) {
  const bot = [];
  for (let x = 0; x < t.w; x++) { let y = t.h - 1; while (y > 0 && t.data[(y * t.w + x) * 4 + 3] < 128) y--; bot.push(y); }
  const line = (a, b) => { let best = [0]; for (let i = a; i < b; i += 6) for (let j = i + ((b - a) >> 2); j < b; j += 6) { const m = (bot[j] - bot[i]) / (j - i); let n = 0; for (let x = a; x < b; x += 4) if (Math.abs(bot[i] + m * (x - i) - bot[x]) < 2.5) n++; if (n > best[0]) best = [n, m, bot[i] - m * i]; } return { m: best[1], q: best[2], votes: best[0] / ((b - a) / 4) }; };
  const low = bot.indexOf(Math.max(...bot)), L = line(10, low - 10), R = line(low + 10, t.w - 10);
  return { L, R, frontX: (R.q - L.q) / (L.m - R.m) };
}
/** Maps x' = a·x, y' = c·x + d·y so both ground edges get slope ±0.5. */
export function straighten(t, { L, R }) {
  const d = 1 / (L.m - R.m), c = 0.5 - d * L.m;
  const ys = [0, c * t.w, d * t.h, c * t.w + d * t.h], y0 = Math.floor(Math.min(...ys)), h = Math.ceil(Math.max(...ys)) - y0;
  const data = Buffer.alloc(t.w * h * 4);
  for (let x = 0; x < t.w; x++) for (let y = 0; y < h; y++) {
    const sy = (y + y0 - c * x) / d, i0 = Math.floor(sy), f = sy - i0, o = (y * t.w + x) * 4;
    let r = 0, g = 0, b = 0, a = 0;
    for (const [i, w] of [[i0, 1 - f], [i0 + 1, f]]) { if (i < 0 || i >= t.h) continue; const p = (i * t.w + x) * 4, al = t.data[p + 3] * w; r += t.data[p] * al; g += t.data[p + 1] * al; b += t.data[p + 2] * al; a += al; }
    if (a > 0) { data[o] = r / a; data[o + 1] = g / a; data[o + 2] = b / a; data[o + 3] = Math.round(a); }
  }
  return { w: t.w, h, data };
}
