import "server-only";
import sharp from "sharp";
import type { CafeShowcase } from "../../application/showcase/cafe-showcase";
import { BACKDROP_ART, BACKDROP_SPRITE_SCALE } from "../scene/backdrop/backdrop-art";
import { BACKDROP_COLORS } from "../scene/backdrop/colors";
import { toCssColor } from "../scene/colors";
import { WALL_HEIGHT } from "../scene/wall-line";
import { areaPolygon, TILE_HEIGHT, TILE_WIDTH, tileToWorld } from "../scene/iso";
import { artLoader, type ArtLoader } from "./art-files";
import { roomPieces } from "./room-pieces";
import { roomShell } from "./room-shell";
import { polygon, standingImage } from "./svg";

/** The part of the picture that the room fills, in px. */
export type PictureFrame = { width: number; height: number; room: { x: number; y: number; width: number; height: number } };

/** Drawn twice as big and then reduced: the outlines come out smooth. */
const OVERSAMPLING = 2;
/** Tiles of sidewalk around the room. */
const SIDEWALK = { width: 2, curb: 0.25 };

/** A photo of the whole café, put together on the server from the same art and measures of the scene. */
export async function roomPicture(cafe: CafeShowcase, { width, height, room }: PictureFrame): Promise<Buffer> {
  const { size } = cafe.room;
  const world = { width: size * TILE_WIDTH, height: size * TILE_HEIGHT + WALL_HEIGHT };
  const zoom = Math.min(room.width / world.width, room.height / world.height);
  const corner = { x: room.x + room.width / 2, y: room.y + (room.height - world.height * zoom) / 2 + WALL_HEIGHT * zoom };

  const load = artLoader(zoom * OVERSAMPLING);
  const [trees, shell, pieces] = await Promise.all([greenery(size, load), roomShell(cafe.room, load), roomPieces(cafe, load)]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * OVERSAMPLING}" height="${height * OVERSAMPLING}" viewBox="0 0 ${width} ${height}">
    <rect width="100%" height="100%" fill="${toCssColor(BACKDROP_COLORS.lawn)}"/>
    <g transform="translate(${corner.x} ${corner.y}) scale(${zoom})">${sidewalk(size)}${trees}${shell}${pieces}</g>
  </svg>`;
  return sharp(Buffer.from(svg), { unlimited: true }).resize(width, height).png().toBuffer();
}

function sidewalk(size: number): string {
  const around = (reach: number) => areaPolygon(-reach, -reach, size + reach * 2, size + reach * 2);
  return polygon(around(SIDEWALK.width + SIDEWALK.curb), BACKDROP_COLORS.curb) + polygon(around(SIDEWALK.width), BACKDROP_COLORS.sidewalk);
}

/** A few trees behind the walls, from the far ones to the near ones. */
async function greenery(size: number, load: ArtLoader): Promise<string> {
  const { tree } = BACKDROP_ART;
  const behind = [0.12, 0.42, 0.75].flatMap((share, i) => [
    { x: size * share, y: -3.4, art: tree[i] },
    { x: -3.4, y: size * share, art: tree[(i + 1) % tree.length] },
  ]);
  const drawn = await Promise.all(
    behind.map(async ({ x, y, art: url }) => {
      const art = await load(url, { scale: BACKDROP_SPRITE_SCALE });
      return art ? standingImage(art, tileToWorld(x, y), { scale: BACKDROP_SPRITE_SCALE }) : "";
    }),
  );
  return drawn.join("");
}
