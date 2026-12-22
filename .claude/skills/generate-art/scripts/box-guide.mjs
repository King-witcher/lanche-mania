// Projection guide: white canvas + red wireframe (visible edges only) of a box in 2:1 isometric.
// usage: box-guide.mjs out.png widthTiles depthTiles heightGamePx canvasW canvasH
import fs from "node:fs"; import zlib from "node:zlib";
const [out, wt, dt, hg, CW, CH] = [process.argv[2], ...process.argv.slice(3).map(Number)];
const HW = 32, HH = 16; // game tile half sizes
const s = Math.min((0.84 * CW) / ((wt + dt) * HW), (0.84 * CH) / ((wt + dt) * HH + hg));
const iso = (x, y) => [(x - y) * HW * s, (x + y) * HH * s];
const minX = -dt * HW * s, maxX = wt * HW * s, minY = -hg * s, maxY = (wt + dt) * HH * s;
const ox = (CW - (maxX - minX)) / 2 - minX, oy = (CH - (maxY - minY)) / 2 - minY;
const P = (x, y, lift = 0) => { const [a, b] = iso(x, y); return [a + ox, b + oy - lift * s]; };
const px = Buffer.alloc(CW * CH * 3, 255);
const dot = (x, y) => { for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) { const X = Math.round(x + dx), Y = Math.round(y + dy); if (X >= 0 && Y >= 0 && X < CW && Y < CH) { const i = (Y * CW + X) * 3; px[i] = 220; px[i + 1] = 30; px[i + 2] = 30; } } };
const line = (a, b) => { const n = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= n; t++) dot(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n); };
const L = P(0, dt), B = P(wt, dt), R = P(wt, 0);
const Tt = P(0, 0, hg), Lt = P(0, dt, hg), Bt = P(wt, dt, hg), Rt = P(wt, 0, hg);
line(L, B); line(B, R); line(L, Lt); line(B, Bt); line(R, Rt); line(Tt, Rt); line(Rt, Bt); line(Bt, Lt); line(Lt, Tt);
const raw = Buffer.alloc(CH * (CW * 3 + 1)); for (let y = 0; y < CH; y++) px.copy(raw, y * (CW * 3 + 1) + 1, y * CW * 3, (y + 1) * CW * 3);
const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
const crc = (b) => { let r = 0xffffffff; for (const x of b) r = crcT[(r ^ x) & 255] ^ (r >>> 8); return (r ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const l = Buffer.alloc(4); l.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(CW, 0); ihdr.writeUInt32BE(CH, 4); ihdr[8] = 8; ihdr[9] = 2;
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
