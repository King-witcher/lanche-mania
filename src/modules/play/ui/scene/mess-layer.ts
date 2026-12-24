import { Container, Graphics, Sprite } from "pixi.js";
import type { Mess } from "@/modules/social/client";
import { SCENE_COLORS } from "./colors";
import { tileToWorld, worldToTile, type Point } from "./iso";
import type { ItemView } from "./item-views";
import { messArt } from "./mess-art";
import { outlineSprite, SPRITE_SCALE, spriteTexture } from "./sprites";
import { messIdOf } from "./types";

const FADE_MS = 350;
/** Over the table's art, under the plates of whoever eats there. */
const OVER_TABLE = 5;

type MessView = { mess: Mess; key: string; art: Container; at: Point; gone: boolean };

/** What there is to clean in a neighbor's café: spills under everybody's feet and dishes left on tables. Cleaned, it fades. */
export class MessLayer {
  /** Right over the floor, under the furniture and the people. */
  readonly floor = new Container();
  private views: MessView[] = [];
  private outline: Sprite | null = null;
  private hoveredId: string | null = null;

  constructor(
    /** Sorted by depth, shared with the furniture. */
    private readonly objects: Container,
  ) {
    this.floor.eventMode = "none";
  }

  show(messes: readonly Mess[], findItem: (itemId: string) => ItemView | undefined): void {
    const next = messes.flatMap((mess) => {
      const table = mess.on === "table" ? findItem(mess.tableId) : undefined;
      const at = mess.on === "floor" ? tileToWorld(mess.cell.x + 0.5, mess.cell.y + 0.5) : table?.anchor;
      return at ? [{ mess, at, depth: table?.display.zIndex ?? 0, key: `${mess.slot}|${at.x}|${at.y}` }] : [];
    });
    const wanted = new Set(next.map(({ key }) => key));
    for (const view of this.views) view.gone = !wanted.has(view.key);
    const known = new Set(this.views.map(({ key }) => key));
    for (const { mess, at, depth, key } of next) {
      if (known.has(key)) continue;
      const art = messView(mess);
      art.position.set(at.x, at.y);
      art.alpha = 0;
      art.eventMode = "none";
      art.zIndex = depth + OVER_TABLE;
      (mess.on === "floor" ? this.floor : this.objects).addChild(art);
      this.views.push({ mess, key, art, at, gone: false });
    }
    this.updateOutline();
  }

  /** The mess on the floor of the tile under a world point: easier to hit than its drawing. */
  floorMessAt(point: Point): string | null {
    const { x, y } = worldToTile(point);
    const view = this.views.find(({ mess, gone }) => !gone && mess.on === "floor" && mess.cell.x === x && mess.cell.y === y);
    return view ? messIdOf(view.mess) : null;
  }

  /** Where a mess on the floor is, also while it fades. */
  boxOf(messId: string): { at: Point; halfHeight: number } | null {
    const view = this.find(messId);
    return view ? { at: view.at, halfHeight: view.art.height / 2 } : null;
  }

  setHovered(messId: string | null): void {
    if (messId === this.hoveredId) return;
    this.hoveredId = messId;
    this.updateOutline();
  }

  tick(deltaMs: number): void {
    for (const { art, gone } of this.views) art.alpha = Math.min(1, Math.max(0, art.alpha + (gone ? -deltaMs : deltaMs) / FADE_MS));
    const faded = this.views.filter(({ art, gone }) => gone && art.alpha <= 0);
    if (faded.length === 0) return;
    for (const { art } of faded) art.destroy();
    this.views = this.views.filter((view) => !faded.includes(view));
  }

  private find(messId: string): MessView | undefined {
    return this.views.find(({ mess }) => mess.on === "floor" && messIdOf(mess) === messId);
  }

  private updateOutline(): void {
    this.outline?.destroy();
    this.outline = null;
    const view = this.hoveredId === null ? undefined : this.find(this.hoveredId);
    if (!view || view.gone || !(view.art instanceof Sprite)) return;
    this.outline = outlineSprite(view.art, SCENE_COLORS.hover);
    if (this.outline) this.floor.addChildAt(this.outline, 0);
  }
}

function messView(mess: Mess): Container {
  const texture = spriteTexture(messArt(mess));
  if (texture) return new Sprite({ texture, anchor: 0.5, scale: SPRITE_SCALE });
  return new Graphics().ellipse(0, 0, 14, 7).fill(SCENE_COLORS.terracotta).stroke({ width: 1.5, color: SCENE_COLORS.outline });
}
