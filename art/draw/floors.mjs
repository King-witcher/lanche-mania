// Geometric floors: 512x512, 2x2 tiles seen from above, seamless on every side (PaintSurface in the catalog).
// One entry per pattern and color; to add a color, add a line to its `colors`.
import { diamond, grid, inEveryColor, mix, piece, points, random, rect, SIZE, wrapped } from "./repeat.mjs";

const TILE = SIZE / 2;

const checks = (n) => ([a, b, grout]) => grid(n, (x, y, i) => piece(rect((x * SIZE) / n, (y * SIZE) / n, SIZE / n), (x + y) % 2 ? b : a, grout, i));

/** Like a picnic cloth: the middle tone is where a colored stripe crosses a light one. */
const gingham = ([strong, light, grout]) => grid(4, (x, y, i) => piece(rect(x * 128, y * 128, 128), [light, mix(light, strong, 0.5), strong][(x % 2) + (y % 2)], grout, i));

const octagons = ([a, b, grout]) => grid(2, (col, row, i) => {
  const cut = 70, far = TILE - cut, [x, y] = [col * TILE, row * TILE];
  const octagon = [[cut, 0], [far, 0], [TILE, cut], [TILE, far], [far, TILE], [cut, TILE], [0, far], [0, cut]].map(([dx, dy]) => [x + dx, y + dy]);
  return piece(octagon, a, grout, i * 2) + piece(diamond(x, y, cut), b, grout, i * 2 + 1);
});

/** In every other row, one in three is colored: this says which. */
const COLORED_IN_ROW = { 0: 0, 2: 1, 4: 2 };
const honeycomb = ([a, b, grout]) => grid(6, (col, row, i) => {
  const w = SIZE / 6, side = w * (2 / 3), cx = col * w + (row % 2 ? w / 2 : 0), cy = row * w;
  const hexagon = [[0, -side], [w / 2, -side / 2], [w / 2, side / 2], [0, side], [-w / 2, side / 2], [-w / 2, -side / 2]].map(([dx, dy]) => [cx + dx, cy + dy]);
  return piece(hexagon, col % 3 === COLORED_IN_ROW[row] ? b : a, grout, i, { gap: 4, edge: 4 });
});

const basketWeave = ([a, b, grout]) => grid(4, (x, y, i) => [0, 1].map((half) => ((x + y) % 2
  ? piece(rect(x * 128 + half * 64, y * 128, 64, 128), a, grout, i * 2 + half)
  : piece(rect(x * 128, y * 128 + half * 64, 128, 64), b, grout, i * 2 + half))).join(""));

/** One big plain tile per tile of the room: as dull as it gets, on purpose. */
const largeTiles = ([color, grout]) => grid(2, (x, y, i) => piece(rect(x * TILE, y * TILE, TILE), color, grout, i, { gap: 4, edge: 3 }));

const MOST_CHIPS = 150;
function terrazzo([base, chipColors, grout]) {
  const chips = [];
  const around = (d) => Math.min(Math.abs(d), SIZE - Math.abs(d));
  for (let seed = 0; seed < 1500 && chips.length < MOST_CHIPS; seed++) {
    const chip = { seed, x: random(seed) * SIZE, y: random(seed + 0.5) * SIZE, r: 7 + random(seed + 0.25) ** 2 * 17 };
    if (chips.every(({ x, y, r }) => Math.hypot(around(x - chip.x), around(y - chip.y)) > r + chip.r + 5)) chips.push(chip);
  }
  const drawn = chips.map(({ seed, x, y, r }) => {
    const corners = 4 + Math.floor(random(seed + 0.7) * 3), color = chipColors[Math.floor(random(seed + 0.4) * chipColors.length)];
    const poly = Array.from({ length: corners }, (_, k) => { const turn = random(seed + 0.9) * 6.28 + (k / corners) * 6.28, d = r * (0.72 + 0.28 * random(seed + k * 0.13)); return [x + Math.cos(turn) * d, y + Math.sin(turn) * d]; });
    return wrapped(`<polygon points="${points(poly)}" fill="${color}" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`, poly);
  }).join("");
  return `<rect width="${SIZE}" height="${SIZE}" fill="${base}"/>${drawn}<path d="M0,0H${SIZE}M0,${TILE}H${SIZE}M0,${SIZE}H${SIZE}M0,0V${SIZE}M${TILE},0V${SIZE}M${SIZE},0V${SIZE}" stroke="${grout}" stroke-width="5"/>`;
}

/** Colors: the two of the pattern and the grout. */
export const PATTERNS = {
  piso_porcelanato: { name: "Porcelanato", draw: largeTiles, colors: { areia: ["#e6ddcd", "#cdc2ae"], cinza: ["#c9c8c4", "#aaa8a3"], grafite: ["#6c6d70", "#545558"] } },
  piso_xadrez: { name: "Xadrez grande", draw: checks(2), colors: { preto: ["#f5f5f5", "#3e4c59", "#aeb4b9"], verde: ["#3f8f6b", "#f6ecd6", "#cdbf9f"], vermelho: ["#c94a3f", "#f8eeda", "#cfbda0"], azul: ["#3f77b5", "#f3efe2", "#c3c1b4"] } },
  piso_xadrez_miudo: { name: "Xadrez miúdo", draw: checks(4), colors: { rosa: ["#e29aa8", "#fbf1e6", "#d9c3b4"], turquesa: ["#5fbab0", "#f8f0dc", "#c9c5ac"], grafite: ["#454a57", "#f3ede0", "#b3aea4"] } },
  piso_octogono: { name: "Octógonos", draw: octagons, colors: { grafite: ["#f5efe2", "#3e4654", "#b7b1a5"], vermelho: ["#f7ead2", "#c2503f", "#cdb698"], verde: ["#e4efe6", "#3c8272", "#a9c0b2"] } },
  piso_colmeia: { name: "Colmeia", draw: honeycomb, colors: { mostarda: ["#f3ead6", "#e6b54a", "#c0ad88"], azul: ["#eef0ea", "#5b93b8", "#b1bab8"], rosa: ["#f6e6df", "#c9788a", "#cdb2a8"] } },
  piso_piquenique: { name: "Toalha de piquenique", draw: gingham, colors: { vermelho: ["#cf5548", "#fbf1df", "#dcb9a4"], azul: ["#4d82b8", "#f4f1e6", "#b4c2c9"], verde: ["#5c9a6c", "#f5f0dc", "#b7c7a8"] } },
  piso_lajota: { name: "Lajota trançada", draw: basketWeave, colors: { terracota: ["#c4623f", "#d98a5c", "#8f4a30"], cinza: ["#8c97a0", "#b3bbc0", "#66707a"], areia: ["#d8b88a", "#ead3aa", "#a88a60"] } },
  piso_granilite: { name: "Granilite", draw: terrazzo, colors: { creme: ["#f4ead8", ["#c9604a", "#5f9a8c", "#e0ab4a", "#6b5a52"], "#cbbda2"], menta: ["#cfe0d8", ["#ffffff", "#5b8f80", "#e79a86", "#40525a"], "#a3bcb1"], grafite: ["#4a4f5c", ["#f2e6d0", "#e0ab4a", "#8fa3b5", "#c9604a"], "#343844"] } },
};

export const FLOORS = inEveryColor(PATTERNS);
