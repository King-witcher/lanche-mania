// usage: contact.mjs out.png cell file...  (grid on a light-teal background, to reveal halos)
import { readPng, writePng, fit } from "./png.mjs";
const [out, cellS, ...files] = process.argv.slice(2); const cell = Number(cellS), cols = Math.min(4, files.length), rows = Math.ceil(files.length / cols);
const W = cols * cell, H = rows * cell, data = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) { data[i * 4] = 150; data[i * 4 + 1] = 200; data[i * 4 + 2] = 190; data[i * 4 + 3] = 255; }
files.forEach((f, n) => { const t = fit(readPng(f), cell - 16), ox = (n % cols) * cell + ((cell - t.w) >> 1), oy = Math.floor(n / cols) * cell + ((cell - t.h) >> 1);
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const s = (y * t.w + x) * 4, d = ((oy + y) * W + ox + x) * 4, a = t.data[s + 3] / 255; for (let c = 0; c < 3; c++) data[d + c] = Math.round(t.data[s + c] * a + data[d + c] * (1 - a)); } });
writePng(out, { w: W, h: H, data });
