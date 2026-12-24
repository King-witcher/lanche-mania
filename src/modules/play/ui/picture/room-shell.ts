import { doorCell } from "@/modules/cafe/client";
import type { DoorStyle } from "@/modules/catalog";
import { doorStyleOf, paintOf } from "../scene/cafe-styles";
import { shade, toCssColor } from "../scene/colors";
import { FRAME, leafAt, OPENING_HEIGHT, openingEnds } from "../scene/door/door-shape";
import { type Affine, IN_SHADE, LEFT_WALL_SHADE, WALL_HEIGHT, wallMatrix } from "../scene/wall-line";
import { areaPolygon, TILE_WIDTH, tileToWorld, type Point } from "../scene/iso";
import type { ArtLoader, EmbeddedArt } from "./art-files";
import { image, polygon } from "./svg";

/** Tiles one repetition of a texture covers (see PaintSurface in the catalog). */
const TILES_PER_TEXTURE = 2;
const TEXTURE_PX = 512;

export type ShellKeys = { size: number; floorKey: string; wallKey: string; doorKey: string };

/** Floor, walls and the closed door: what stands behind everything else. */
export async function roomShell({ size, floorKey, wallKey, doorKey }: ShellKeys, load: ArtLoader): Promise<string> {
  const floor = paintOf("floor", floorKey);
  const wall = paintOf("wall", wallKey);
  if (!floor || !wall) return "";
  const scale = (TILES_PER_TEXTURE * TILE_WIDTH) / TEXTURE_PX;
  const [floorArt, rightArt, leftArt, door] = await Promise.all([
    load(floor.visual.texture, { scale }),
    load(wall.visual.texture, { scale }),
    load(wall.visual.texture, { scale, tint: shade(0xffffff, LEFT_WALL_SHADE) }),
    closedDoor(size, doorStyleOf(doorKey), load),
  ]);

  const floorArea = areaPolygon(0, 0, size, size);
  const rightWall = standing(tileToWorld(0, 0), tileToWorld(size, 0), WALL_HEIGHT);
  const leftWall = standing(tileToWorld(0, size), tileToWorld(0, 0), WALL_HEIGHT);
  const top = [tileToWorld(0, size), tileToWorld(0, 0), tileToWorld(size, 0)].map(({ x, y }) => `${x},${y - WALL_HEIGHT}`);
  return [
    covered("floor", floorArea, floorArt ? tiled(floorArt, size, size, floorMatrix) : checkered(size, floor.visual)),
    covered("right", rightWall, polygon(rightWall, wall.visual.color) + (rightArt ? tiled(rightArt, size, 1, wallSide(1)) : "")),
    covered(
      "left",
      leftWall,
      polygon(leftWall, shade(wall.visual.color, LEFT_WALL_SHADE)) + (leftArt ? tiled(leftArt, size, 1, wallSide(-1)) : ""),
    ),
    `<polyline points="${top.join(" ")}" fill="none" stroke="${toCssColor(shade(wall.visual.accent, 0.7))}" stroke-width="3" stroke-linejoin="round"/>`,
    door,
  ].join("");
}

/** From px of the texture to the world. */
type TextureMatrix = (art: EmbeddedArt) => Affine;

const floorMatrix: TextureMatrix = ({ width, height }) => {
  const x = tileToWorld(TILES_PER_TEXTURE, 0);
  const y = tileToWorld(0, TILES_PER_TEXTURE);
  return [x.x / width, x.y / width, y.x / height, y.y / height, 0, 0];
};

/** `side`: 1 for the right wall, -1 for the left one. Both start at the back corner. */
const wallSide =
  (side: 1 | -1): TextureMatrix =>
  ({ width, height }) => {
    const along = tileToWorld(TILES_PER_TEXTURE, 0);
    return [(side * along.x) / width, along.y / width, 0, WALL_HEIGHT / height, 0, -WALL_HEIGHT];
  };

/** Repeats a texture over an area of so many tiles; a wall is a single row. Each copy is a little bigger, so no seam shows. */
function tiled(art: EmbeddedArt, width: number, depth: number, matrixOf: TextureMatrix): string {
  const copies: string[] = [];
  for (let x = 0; x < width / TILES_PER_TEXTURE; x++) {
    for (let y = 0; y < depth / TILES_PER_TEXTURE; y++) {
      copies.push(
        `<image href="${art.href}" x="${x * art.width}" y="${y * art.height}" width="${art.width + 1}" height="${art.height + 1}" preserveAspectRatio="none"/>`,
      );
    }
  }
  return `<g transform="matrix(${matrixOf(art).join(" ")})">${copies.join("")}</g>`;
}

function checkered(size: number, { color, accent }: { color: number; accent: number }): string {
  const cells = Array.from({ length: size * size }, (_, i) => ({ x: i % size, y: Math.floor(i / size) }));
  return cells.map(({ x, y }) => polygon(areaPolygon(x, y), (x + y) % 2 === 0 ? color : accent)).join("");
}

const covered = (id: string, area: readonly number[], content: string): string =>
  `<clipPath id="${id}"><polygon points="${area.join(" ")}"/></clipPath><g clip-path="url(#${id})">${content}</g>`;

async function closedDoor(size: number, { visual }: DoorStyle, load: ArtLoader): Promise<string> {
  const cell = doorCell(size);
  const { near, far } = openingEnds(cell);
  const [leafArt, frameArt] = await Promise.all([visual.sprite.leaf, visual.sprite.frame].map((url) => load(url, { tint: IN_SHADE })));
  const { hinge, free } = leafAt(cell, 0);
  const leafLine = { left: free, right: hinge };
  const frameLine = { left: tileToWorld(0, near.y + FRAME.side), right: tileToWorld(0, far.y - FRAME.side) };
  return [
    polygon(areaPolygon(0.18, cell.y + 0.16, 0.54, 0.68), visual.mat),
    polygon(standing(leafLine.left, leafLine.right, OPENING_HEIGHT), visual.color),
    leafArt ? image(leafArt, wallMatrix(leafArt, leafLine, OPENING_HEIGHT)) : "",
    frameArt ? image(frameArt, wallMatrix(frameArt, frameLine, FRAME.height)) : "",
  ].join("");
}

/** A vertical quad standing on the floor line from `a` to `b`. */
const standing = (a: Point, b: Point, height: number): number[] => [a.x, a.y, b.x, b.y, b.x, b.y - height, a.x, a.y - height];
