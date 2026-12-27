import { type Container, Sprite } from "pixi.js";
import { SCENE_COLORS } from "./colors";
import { SPRITE_SCALE, tileToWorld, zIndexAt, type Point } from "./iso";
import { MAILBOX_ART } from "./scene-art";
import { outlineSprite, spriteTexture } from "./sprites";

/** On the sidewalk, past the end of the wall with the door: anywhere closer to the door, the wall would hide it. */
const SPOT = { x: -0.4, beyondRoom: 0.4 } as const;
/** The foot of the post, as a share of the width: the open lid makes the art wider on one side. */
const POST = { empty: 0.494, withMail: 0.55 } as const;
/** Easier to hit than its drawing, in world px. */
const REACH = { x: 24, above: 62, below: 8 } as const;
/** With mail inside it gives a little shake now and then. */
const SHAKE = { everyMs: 4_000, lastsMs: 500, angle: 0.07 } as const;

/** Where the neighbors' letters arrive, outside the café. */
export class Mailbox {
  private readonly art = new Sprite();
  private outline: Sprite | null = null;
  private hasMail = false;
  private hovered = false;
  private elapsedMs = 0;

  constructor(
    /** Sorted by depth, with whoever walks by. */
    private readonly street: Container,
  ) {
    this.art.scale.set(SPRITE_SCALE);
    this.art.eventMode = "none";
    street.addChild(this.art);
    this.draw();
  }

  place(roomSize: number): void {
    const y = roomSize + SPOT.beyondRoom;
    const foot = tileToWorld(SPOT.x, y);
    this.art.position.set(foot.x, foot.y);
    this.art.zIndex = zIndexAt(SPOT.x, y);
    this.updateOutline();
  }

  show(hasMail: boolean): void {
    if (hasMail === this.hasMail) return;
    this.hasMail = hasMail;
    this.elapsedMs = 0;
    this.draw();
  }

  setHovered(hovered: boolean): void {
    if (hovered === this.hovered) return;
    this.hovered = hovered;
    this.updateOutline();
  }

  contains({ x, y }: Point): boolean {
    const up = this.art.y - y;
    return Math.abs(x - this.art.x) <= REACH.x && up <= REACH.above && up >= -REACH.below;
  }

  get box(): { x: number; top: number; bottom: number } {
    return { x: this.art.x, top: this.art.y - REACH.above, bottom: this.art.y };
  }

  tick(deltaMs: number): void {
    this.elapsedMs += deltaMs;
    const at = this.elapsedMs % SHAKE.everyMs;
    // Still under the mouse: the outline does not follow the shake.
    const shaking = this.hasMail && !this.hovered && at < SHAKE.lastsMs;
    this.art.rotation = shaking ? SHAKE.angle * Math.sin((at / SHAKE.lastsMs) * Math.PI * 4) * (1 - at / SHAKE.lastsMs) : 0;
  }

  private draw(): void {
    const texture = spriteTexture(this.hasMail ? MAILBOX_ART.withMail : MAILBOX_ART.empty);
    this.art.visible = texture !== null;
    if (texture) this.art.texture = texture;
    this.art.anchor.set(this.hasMail ? POST.withMail : POST.empty, 1);
    this.updateOutline();
  }

  private updateOutline(): void {
    this.outline?.destroy();
    this.outline = null;
    if (!this.hovered || !this.art.visible) return;
    this.art.rotation = 0;
    this.outline = outlineSprite(this.art, SCENE_COLORS.hover);
    if (!this.outline) return;
    this.outline.zIndex = this.art.zIndex - 0.5;
    this.street.addChild(this.outline);
  }
}
