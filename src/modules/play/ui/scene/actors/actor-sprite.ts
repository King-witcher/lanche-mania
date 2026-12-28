import { Container, Graphics, Sprite, type Texture } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import { dishView } from "../dish-art";
import { heartView } from "../heart";
import { SPRITE_SCALE, tileToWorld, zIndexAt, type Point } from "../iso";
import { actorUrls, SOLES, type ActorArt, type ActorPoses } from "../actor-art";
import { isOnSprite, loadSprites, spriteTexture, unloadedSprites } from "../sprites";

/** `order`: the dish the customer is waiting for. */
export type Bubble = { kind: "order"; recipeKey: string | null } | { kind: "happy" } | { kind: "charmed" } | null;

/** The colors are for the placeholder person drawn when the art fails to load. */
export type ActorLook = { art: ActorArt; bodyColor: number; headColor?: number; apron?: boolean };

const BODY_HEIGHT = 64;
const BUBBLE_Y = -BODY_HEIGHT - 16;
const TRAY_Y = -26;
/** Inside the bubble, and for the charmed also around it. `up`: above its center. In world px. */
const HEARTS = {
  order: [],
  happy: [{ x: 0, up: 0, width: 14 }],
  charmed: [
    { x: 0, up: 0, width: 16 },
    { x: -13, up: 11, width: 10 },
    { x: 13, up: 13, width: 12 },
  ],
} as const;
/** Easier to hit than the drawing, for a finger, in world px. */
const REACH = { x: 16, above: BODY_HEIGHT, below: 4 } as const;
/** Each step is two pictures (stride, then feet together); two steps cover about one tile. */
const WALK_FRAME_MS = 115;
const PEDAL_FRAME_MS = 260;

export type Motion = "idle" | "walk" | "sit";

type PoseTextures = { idle: Texture; walk: Texture[]; sit: Texture; ride: Texture[] };

/**
 * A person: shadow, body and an optional bubble or carried dish. `pos` is in fractional tiles.
 * The first time somebody comes, their art loads now: until it arrives they do everything as usual, only unseen.
 */
export class ActorSprite {
  readonly container = new Container();
  /** On their bike: moving shows them pedaling. */
  riding = false;
  private body: Sprite | null = null;
  private art: { front: PoseTextures; back: PoseTextures } | null = null;
  private readonly shadow = new Graphics().ellipse(0, 0, 10, 5).fill({ color: 0x000000, alpha: 0.18 });
  private readonly bubble = new Container();
  private readonly tray = new Container();
  private bubbleKey = "";
  private trayKey = "";
  private walkedMs = 0;

  constructor(look: ActorLook) {
    this.container.eventMode = "none";
    this.container.addChild(this.shadow, this.tray, this.bubble);
    const missing = unloadedSprites(actorUrls(look.art));
    if (missing.length === 0) {
      this.dress(look);
      return;
    }
    this.container.renderable = false;
    void loadSprites(missing).then(() => {
      if (this.container.destroyed) return;
      this.container.renderable = true;
      this.dress(look);
    });
  }

  private dress(look: ActorLook): void {
    const front = poseTextures(look.art.front);
    const back = poseTextures(look.art.back);
    if (front && back) {
      this.art = { front, back };
      this.body = new Sprite({ texture: front.idle, anchor: { x: 0.5, y: SOLES } });
      this.body.scale.set(SPRITE_SCALE);
    }
    this.container.addChildAt(this.body ?? placeholderBody(look), 1);
  }

  /**
   * `outdoors`: on the street, where things are sorted by their exact position.
   * `behind`: drawn before the furniture of its own tile (someone sitting with the backrest toward us).
   */
  place(pos: Point, { lift = 0, behind = false, outdoors = false } = {}): void {
    const world = tileToWorld(pos.x, pos.y);
    this.container.position.set(world.x, world.y - lift);
    // Furniture is right at the z-index of its tile: +5 draws the person over it, −1 under it.
    // Two people on the same tile: the fraction (under 1) puts the closer one in front.
    const cell = { x: Math.floor(pos.x), y: Math.floor(pos.y) };
    const within = (pos.x - cell.x + pos.y - cell.y) * 0.45;
    this.container.zIndex = outdoors ? zIndexAt(pos.x, pos.y) : zIndexAt(cell.x, cell.y) + (behind ? -1 : 5 + within);
  }

  /**
   * Turns toward a direction in tiles and advances the walk. The art looks to
   * +y (screen bottom-left) or −y (top-right, from behind); mirroring covers ±x.
   */
  animate(direction: Point, motion: Motion, deltaMs: number): void {
    this.walkedMs = motion === "walk" ? this.walkedMs + deltaMs : 0;
    this.shadow.visible = motion !== "sit";
    if (!this.body || !this.art || (direction.x === 0 && direction.y === 0)) return;
    const alongX = Math.abs(direction.x) > Math.abs(direction.y);
    const away = alongX ? direction.x < 0 : direction.y < 0;
    this.body.texture = this.frame(away ? this.art.back : this.art.front, motion);
    this.body.scale.x = alongX ? -SPRITE_SCALE : SPRITE_SCALE;
    // Seen from behind, the body hides what the hands carry.
    this.tray.visible = !away;
  }

  private frame(poses: PoseTextures, motion: Motion): Texture {
    if (this.riding) return poses.ride[Math.floor(this.walkedMs / PEDAL_FRAME_MS) % poses.ride.length];
    if (motion !== "walk") return poses[motion];
    const step = Math.floor(this.walkedMs / WALK_FRAME_MS) % 4;
    return step % 2 === 0 ? poses.walk[step / 2] : poses.idle;
  }

  setBubble(bubble: Bubble): void {
    const key = bubble ? `${bubble.kind}:${"recipeKey" in bubble ? bubble.recipeKey : ""}` : "";
    if (key === this.bubbleKey) return;
    this.bubbleKey = key;
    for (const child of this.bubble.removeChildren()) child.destroy();
    if (!bubble) return;
    const y = BUBBLE_Y;
    const g = new Graphics()
      .roundRect(-12, y - 11, 24, 22, 7)
      .fill(0xffffff)
      .stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.4 });
    this.bubble.addChild(g);
    for (const { x, up, width } of HEARTS[bubble.kind]) {
      const heart = heartView({ x, y: y - up }, width);
      if (heart) this.bubble.addChild(heart);
    }
    if (bubble.kind === "order") {
      const dish = dishView(bubble.recipeKey, 18);
      dish.position.set(0, y);
      this.bubble.addChild(dish);
    }
  }

  /** A dish held in front of the body (waiter bringing it), or nothing. */
  setCarrying(dish: { recipeKey: string | null } | null): void {
    const key = dish ? `dish:${dish.recipeKey}` : "";
    if (key === this.trayKey) return;
    this.trayKey = key;
    for (const child of this.tray.removeChildren()) child.destroy();
    if (!dish) return;
    const view = dishView(dish.recipeKey, 16);
    view.position.set(0, TRAY_Y);
    this.tray.addChild(view);
  }

  /** Just above the bubble, in the world: where what they pay rises from. */
  get overhead(): Point {
    return { x: this.container.x, y: this.container.y + BUBBLE_Y - 20 };
  }

  /** Where a speech balloon points: over the head, clear of the small bubble when there is one. */
  get speechSpot(): Point {
    return { x: this.container.x, y: this.container.y - BODY_HEIGHT - (this.bubbleKey ? 30 : 4) };
  }

  /** Where they stand, in the world. */
  get feet(): Point {
    return { x: this.container.x, y: this.container.y };
  }

  /** Whether a world point touches the person's drawing. Still in the car, they cannot be seen. */
  contains(point: Point): boolean {
    const { x, y, visible, alpha } = this.container;
    return visible && alpha > 0.5 && this.body !== null && isOnSprite(this.body, { x: point.x - x, y: point.y - y });
  }

  /** Whether a world point is close enough to click on the person. */
  isWithinReach({ x, y }: Point): boolean {
    const { x: footX, y: footY, visible, alpha } = this.container;
    const up = footY - y;
    return visible && alpha > 0.5 && Math.abs(x - footX) <= REACH.x && up <= REACH.above && up >= -REACH.below;
  }

  /** From head to feet, in the world. */
  get box(): { x: number; top: number; bottom: number } {
    const { x, y } = this.container;
    return { x, top: y - BODY_HEIGHT, bottom: y };
  }

  set alpha(value: number) {
    this.container.alpha = value;
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}

/** Poses that did not load fall back to `idle`; without `idle` there is no art. */
function poseTextures(poses: ActorPoses): PoseTextures | null {
  const idle = spriteTexture(poses.idle);
  if (!idle) return null;
  return {
    idle,
    walk: poses.walk.map((url) => spriteTexture(url) ?? idle),
    sit: spriteTexture(poses.sit) ?? idle,
    ride: (poses.ride ?? [poses.idle]).map((url) => spriteTexture(url) ?? idle),
  };
}

function placeholderBody({ bodyColor, headColor = 0xf1c9a5, apron = false }: ActorLook): Graphics {
  const body = new Graphics()
    .roundRect(-6, -24, 12, 20, 5)
    .fill(bodyColor)
    .circle(0, -29, 6)
    .fill(headColor);
  if (apron) body.roundRect(-4, -18, 8, 12, 2).fill(0xffffff);
  return body;
}
