import { Container, Matrix, TilingSprite, type Texture } from "pixi.js";
import { doorCell } from "@/modules/cafe/client";
import { shade } from "./colors";
import { OPENING_HEIGHT, openingEnds } from "./door/door-shape";
import type { RoomSpec } from "./draw-room";
import { LEFT_WALL_SHADE, WALL_HEIGHT } from "./wall-line";
import { tileToWorld } from "./iso";
import { spriteTexture } from "./sprites";

/** Tiles one repetition of a texture covers (see PaintSurface in the catalog). The files are 512x512: a power of two repeats without seams. */
const TILES_PER_TEXTURE = 2;

/** Floor and wall textures, laid over the plain colors of `drawRoom`; empty for surfaces that have none. */
export class RoomArt {
  readonly container = new Container({ eventMode: "none" });

  draw({ size, floor, wall }: RoomSpec): void {
    for (const child of this.container.removeChildren()) child.destroy();
    const floorTexture = smooth(spriteTexture(floor.visual.texture));
    if (floorTexture) this.layFloor(floorTexture, size);
    const wallTexture = smooth(spriteTexture(wall.visual.texture));
    if (wallTexture) this.layWalls(wallTexture, size);
  }

  private layFloor(texture: Texture, size: number): void {
    const perTile = texture.width / TILES_PER_TEXTURE;
    const sprite = new TilingSprite({ texture, width: size * perTile, height: size * perTile });
    const x = tileToWorld(1, 0);
    const y = tileToWorld(0, 1);
    this.lay(sprite, new Matrix(x.x / perTile, x.y / perTile, y.x / perTile, y.y / perTile, 0, 0));
  }

  private layWalls(texture: Texture, size: number): void {
    this.layWallPart(texture, "right", { from: 0, to: size, bottom: 0 });
    // The left wall goes around the door's opening.
    const { near, far } = openingEnds(doorCell(size));
    this.layWallPart(texture, "left", { from: 0, to: far.y, bottom: 0 });
    this.layWallPart(texture, "left", { from: far.y, to: near.y, bottom: OPENING_HEIGHT });
    this.layWallPart(texture, "left", { from: near.y, to: size, bottom: 0 });
  }

  /** The strip of a wall between two distances (in tiles) from the back corner, from `bottom` px up to the top. */
  private layWallPart(texture: Texture, side: "left" | "right", { from, to, bottom }: { from: number; to: number; bottom: number }): void {
    const perTile = texture.width / TILES_PER_TEXTURE;
    const perPx = texture.height / WALL_HEIGHT;
    const sprite = new TilingSprite({
      texture,
      width: (to - from) * perTile,
      height: (WALL_HEIGHT - bottom) * perPx,
      tilePosition: { x: -from * perTile, y: 0 },
    });
    if (side === "left") sprite.tint = shade(0xffffff, LEFT_WALL_SHADE);
    const at = (distance: number) => (side === "left" ? tileToWorld(0, distance) : tileToWorld(distance, 0));
    const start = at(from);
    const along = at(1);
    this.lay(sprite, new Matrix(along.x / perTile, along.y / perTile, 0, 1 / perPx, start.x, start.y - WALL_HEIGHT));
  }

  private lay(sprite: TilingSprite, matrix: Matrix): void {
    sprite.setFromMatrix(matrix);
    this.container.addChild(sprite);
  }
}

/** Fine patterns shimmer when drawn much smaller than the file, unless the GPU keeps smaller copies to pick from. */
function smooth(texture: Texture | null): Texture | null {
  if (texture) texture.source.autoGenerateMipmaps = true;
  return texture;
}
