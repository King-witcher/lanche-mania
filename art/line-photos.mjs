/**
 * The photo of each collection in the shop: a corner of a room set with its pieces, put together from
 * the PNGs of the game. Changed one of them, or made a new collection? Run it again.
 *   node art/line-photos.mjs [collection...]
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SPRITES = path.join(import.meta.dirname, "sprites");
const OUT = path.join(import.meta.dirname, "../public/sprites/lines");
const WIDTH = 720;
const HEIGHT = 480;
/** Pixels of photo per pixel of the scene. */
const ZOOM = 2.3;
/** The scene's own measures (play/ui/scene): half a tile, the wall, and how big the files are. */
const HALF_W = 32 * ZOOM;
const HALF_H = 16 * ZOOM;
const WALL = 96 * ZOOM;
const FILE_SCALE = ZOOM / 6;
const WALL_FILE_PX_PER_TILE = 271;
const WALL_ART_TOP = 90 * ZOOM;
/** Where the back corner of the floor falls. */
const CORNER = { x: WIDTH / 2, y: 196 };
const TEXTURE = 512;
const REPEATS = [0, 1, 2, 3];

/**
 * `counter` stands along the right wall. `floor` pieces are [file, x, y, width, depth], in tiles from the
 * back corner; `left` and `right` hang on the walls: [file, first tile, width].
 */
const PHOTOS = {
  caseira: {
    paint: ["piso_madeira", "parede_raminhos_creme"],
    table: "mesa_quadrada_branco",
    chair: ["cadeira_fazenda", ""],
    counter: "balcao_fazenda",
    floor: [["luminaria_piso", 0, 0], ["vaso_planta", 0, 4]],
    left: [["janela_cortina", 1, 2]],
    right: [["quadro_flores", 1, 1]],
  },
  moderna: {
    paint: ["piso_porcelanato_areia", "parede_mdf_branco"],
    table: "mesa_moderna",
    chair: ["cadeira_moderna", "_salvia"],
    counter: "balcao_moderno",
    floor: [["vaso_planta", 0, 0], ["vaso_planta", 0, 4]],
  },
  bistro: {
    paint: ["piso_octogono_grafite", "parede_lambri"],
    table: "mesa_marmore",
    chair: ["cadeira_estofada", ""],
    counter: "balcao_marmore",
    floor: [["cafeteira_cobre", 0, 0]],
    left: [["quadro_paisagem", 1, 2], ["arandela_latao", 4, 1]],
    right: [["arandela_latao", 1, 1]],
  },
  retro: {
    paint: ["piso_xadrez_preto", "parede_listrada"],
    table: "mesa_retro",
    chair: ["cadeira_retro", ""],
    counter: "balcao_retro",
    floor: [["jukebox", 0, 0]],
    left: [["letreiro_xicara", 1, 2]],
    right: [["relogio_retro", 1, 1]],
  },
  industrial: {
    paint: ["piso_cimento", "parede_tijolo"],
    table: "mesa_industrial",
    chair: ["cadeira_industrial", ""],
    counter: "balcao_industrial",
    floor: [["refletor_tripe", 0, 0]],
    left: [["lousa_cardapio", 1, 2]],
    right: [["prateleira_canos", 3, 2]],
  },
  indiana: {
    paint: ["piso_indiano", "parede_indiana"],
    table: "mesa_indiana",
    chair: ["cadeira_indiana", ""],
    counter: "balcao_indiano",
    floor: [["urli_flores", 0, 0]],
    left: [["tapecaria_elefante", 1, 2]],
    right: [["espelho_arco", 1, 1]],
  },
  classica: {
    paint: ["piso_marmore_xadrez_siena", "parede_palacio_champanhe"],
    table: "mesa_classica",
    chair: ["cadeira_classica", ""],
    counter: "balcao_classico",
    floor: [["relogio_pendulo", 0, 0]],
  },
  gala: {
    paint: ["piso_marmore", "parede_azulejo"],
    table: "mesa_gala",
    chair: ["cadeira_gala", ""],
    counter: "balcao_gala",
    floor: [["xicara_ouro", 0, 0]],
    left: [["relogio_sol", 2, 1]],
    right: [["espelho_gala", 1, 1]],
  },
  jardim: {
    paint: ["piso_calcada", "parede_jardim_vertical_branco"],
    table: "mesa_jardim",
    chair: ["cadeira_jardim", ""],
    floor: [["fonte_pedra", 3, 0, 2, 2], ["vaso_planta", 0, 0], ["vaso_planta", 0, 4]],
  },
};
/** The table and its four chairs: which side each one shows, and whether it is mirrored. */
const TABLE = { x: 2, y: 2 };
const SEATS = [
  { x: 2, y: 1, side: "frente", mirrored: false },
  { x: 1, y: 2, side: "frente", mirrored: true },
  { x: 2, y: 3, side: "costas", mirrored: false },
  { x: 3, y: 2, side: "costas", mirrored: true },
];

async function embed(folder, name) {
  const file = await fs.readFile(path.join(SPRITES, folder, `${name}.png`));
  const { width, height } = await sharp(file).metadata();
  return { href: `data:image/png;base64,${file.toString("base64")}`, width, height };
}

async function standing([name, x, y, width = 1, depth = 1], mirrored = false) {
  const art = await embed("furniture", name);
  const w = art.width * FILE_SCALE;
  const h = art.height * FILE_SCALE;
  const centerX = CORNER.x + (x - y + (width - depth) / 2) * HALF_W;
  const bottom = CORNER.y + (x + width + y + depth) * HALF_H;
  const flip = mirrored ? -1 : 1;
  const svg = `<g transform="translate(${centerX} ${bottom - h}) scale(${flip} 1)"><image href="${art.href}" x="${-w / 2}" width="${w}" height="${h}"/></g>`;
  return { depth: x + width + y + depth, svg };
}

/** `side`: 1 for the right wall, -1 for the left one, which is in the shade. */
async function hanging([name, first, width], side) {
  const art = await embed("wall", name);
  const tiles = art.width / WALL_FILE_PX_PER_TILE;
  // The left wall reads from the door to the corner, so the art starts at its far end.
  const middle = first + width / 2;
  const start = side > 0 ? middle - tiles / 2 : middle + tiles / 2;
  const x = CORNER.x + side * start * HALF_W;
  const y = CORNER.y + start * HALF_H - WALL_ART_TOP;
  const matrix = [(tiles * HALF_W) / art.width, (side * tiles * HALF_H) / art.width, 0, FILE_SCALE, x, y];
  return `<image href="${art.href}" width="${art.width}" height="${art.height}" transform="matrix(${matrix.join(" ")})"/>`;
}

/** One tile more than the texture each time, so no seam shows. */
const repeated = (href, x, y) => `<image href="${href}" x="${x * TEXTURE}" y="${y * TEXTURE}" width="${TEXTURE + 1}" height="${TEXTURE + 1}"/>`;

async function room([floorName, wallName]) {
  const [floor, wall] = await Promise.all([embed("surfaces", floorName), embed("surfaces", wallName)]);
  const u = (2 * HALF_W) / TEXTURE;
  const v = (2 * HALF_H) / TEXTURE;
  const floorSvg = REPEATS.flatMap((x) => REPEATS.map((y) => repeated(floor.href, x, y))).join("");
  const walls = [1, -1].map((side) => {
    const shade = side < 0 ? `<rect width="${REPEATS.length * TEXTURE}" height="${TEXTURE}" fill="#3b2414" opacity="0.12"/>` : "";
    const strip = REPEATS.map((x) => repeated(wall.href, x, 0)).join("");
    return `<g transform="matrix(${side * u} ${v} 0 ${WALL / TEXTURE} ${CORNER.x} ${CORNER.y - WALL})">${strip}${shade}</g>`;
  });
  return `<g transform="matrix(${u} ${v} ${-u} ${v} ${CORNER.x} ${CORNER.y})">${floorSvg}</g>${walls.join("")}`;
}

async function photo({ paint, table, chair: [chair, color], counter, floor, left = [], right = [] }) {
  const counters = counter ? [[counter, 3, 0], [counter, 4, 0]] : [];
  const [background, onWalls, pieces] = await Promise.all([
    room(paint),
    Promise.all([...left.map((piece) => hanging(piece, -1)), ...right.map((piece) => hanging(piece, 1))]),
    Promise.all([
      ...[...counters, ...floor, [table, TABLE.x, TABLE.y]].map((piece) => standing(piece)),
      ...SEATS.map(({ x, y, side, mirrored }) => standing([`${chair}_${side}${color}`, x, y], mirrored)),
    ]),
  ]);
  const standingSvg = pieces.sort((a, b) => a.depth - b.depth).map(({ svg }) => svg);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}"><rect width="100%" height="100%" fill="#efe6d5"/>${background}${onWalls.join("")}${standingSvg.join("")}</svg>`;
}

const asked = process.argv.slice(2);
await fs.mkdir(OUT, { recursive: true });
for (const [key, setting] of Object.entries(PHOTOS)) {
  if (asked.length > 0 && !asked.includes(key)) continue;
  const svg = Buffer.from(await photo(setting));
  await sharp(svg, { unlimited: true }).webp({ quality: 86 }).toFile(path.join(OUT, `${key}.webp`));
  console.log(`public/sprites/lines/${key}.webp`);
}
