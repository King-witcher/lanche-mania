import { Container, Graphics, Matrix, Sprite } from "pixi.js";
import type { DoorStyle } from "@/modules/catalog";
import { SCENE_COLORS, shade } from "../colors";
import { areaPolygon, depthOf, tileToWorld, type Cell, type Point } from "../iso";
import { spriteTexture } from "../sprites";
import { FRAME, leafAt, OPENING_HEIGHT, OPENING_WIDTH, openingEnds } from "./door-shape";

/** How deep the wall looks through the opening, in tiles. */
const WALL_DEPTH = 0.14;
/** Like the left wall itself, in the shade. */
const IN_SHADE = 0xe6e2de;

/** Draws the door: the frame on the wall, and the leaf among the room's objects because it swings over the floor. */
export class DoorView {
  /** Goes right over the wall. */
  readonly frame = new Container();
  private readonly surround = new Graphics();
  private readonly casing = new Sprite();
  private readonly leaf = new Container();
  private readonly edges = new Graphics();
  private readonly face = new Sprite();
  private door: Cell | null = null;
  private colors: DoorStyle["visual"] | null = null;
  private openness = -1;

  constructor(objects: Container) {
    this.casing.tint = IN_SHADE;
    this.frame.addChild(this.surround, this.casing);
    this.leaf.eventMode = "none";
    this.leaf.addChild(this.edges, this.face);
    objects.addChild(this.leaf);
  }

  place(door: Cell, { visual }: DoorStyle): void {
    this.door = door;
    this.colors = visual;
    showArt(this.casing, visual.sprite.frame);
    showArt(this.face, visual.sprite.leaf);
    // Behind everything on the door's tile, in front of the tile next to it.
    this.leaf.zIndex = depthOf(door.x, door.y) * 10 - 1;
    this.drawFrame(door, visual);
    this.openness = -1;
    this.setOpenness(0);
  }

  setOpenness(openness: number): void {
    if (!this.door || !this.colors || openness === this.openness) return;
    const { color, edge } = this.colors;
    this.openness = openness;
    const { hinge, free, backHinge, backFree, showsOutside } = leafAt(this.door, openness);
    this.edges
      .clear()
      .poly(standing(free, backFree, OPENING_HEIGHT))
      .fill(edge)
      .poly([hinge, free, backFree, backHinge].flatMap(({ x, y }) => [x, y - OPENING_HEIGHT]))
      .fill(shade(edge, 1.25));
    if (!this.face.visible) {
      this.edges.poly(standing(hinge, free, OPENING_HEIGHT)).fill(color);
      return;
    }
    this.face.tint = showsOutside ? 0xffffff : IN_SHADE;
    layOnWall(this.face, free, hinge, OPENING_HEIGHT);
  }

  private drawFrame(door: Cell, { frame, edge, mat }: DoorStyle["visual"]): void {
    const { near, far } = openingEnds(door);
    const farFoot = tileToWorld(far.x, far.y);
    this.surround
      .clear()
      .poly(areaPolygon(-WALL_DEPTH, far.y, WALL_DEPTH, OPENING_WIDTH))
      .fill(edge)
      .poly(standing(farFoot, tileToWorld(-WALL_DEPTH, far.y), OPENING_HEIGHT))
      .fill(shade(frame, 0.7));
    this.drawMat(door, mat);

    const left = tileToWorld(0, near.y + FRAME.side);
    const right = tileToWorld(0, far.y - FRAME.side);
    if (this.casing.visible) return layOnWall(this.casing, left, right, FRAME.height);
    const nearFoot = tileToWorld(near.x, near.y);
    const lintel = (foot: Point) => ({ x: foot.x, y: foot.y - OPENING_HEIGHT });
    this.surround
      .poly(standing(left, nearFoot, FRAME.height))
      .poly(standing(farFoot, right, FRAME.height))
      .poly(standing(lintel(nearFoot), lintel(farFoot), FRAME.height - OPENING_HEIGHT))
      .fill(frame);
  }

  private drawMat({ y }: Cell, color: number): void {
    this.surround
      .poly(areaPolygon(0.14, y + 0.12, 0.62, 0.76))
      .fill(shade(color, 0.5))
      .poly(areaPolygon(0.18, y + 0.16, 0.54, 0.68))
      .fill(color)
      .poly(areaPolygon(0.26, y + 0.24, 0.38, 0.52))
      .stroke({ width: 1.5, color: SCENE_COLORS.cream, alpha: 0.8 });
  }
}

/** Hidden when it did not load: the plain colors show instead. */
function showArt(sprite: Sprite, url: string): void {
  const texture = spriteTexture(url);
  sprite.visible = texture !== null;
  if (texture) sprite.texture = texture;
}

/** Skews a flat picture into the vertical plane over the floor line from `left` to `right` (the picture's sides). */
function layOnWall(sprite: Sprite, left: Point, right: Point, height: number): void {
  const { width, height: pictureHeight } = sprite.texture;
  sprite.setFromMatrix(
    new Matrix((right.x - left.x) / width, (right.y - left.y) / width, 0, height / pictureHeight, left.x, left.y - height),
  );
}

/** A vertical quad standing on the floor line from `a` to `b`. */
const standing = (a: Point, b: Point, height: number): number[] => [a.x, a.y, b.x, b.y, b.x, b.y - height, a.x, a.y - height];
