import { Sprite, type Container } from "pixi.js";
import type { CafeView } from "@/modules/cafe/client";
import { SCENE_COLORS } from "./colors";
import { CounterIndicator } from "./counter-indicator";
import { buildItemViews, type ItemView } from "./item-views";
import { outlineSprite } from "./sprites";
import { StoveIndicator } from "./stove-indicator";
import type { SceneSnapshot, SceneView } from "./types";

/** The placed furniture: its art, the bubbles over stoves and counters, and the outline of the hovered and selected ones. */
export class ItemLayer {
  private views: ItemView[] = [];
  private stoves = new Map<string, StoveIndicator>();
  private counters = new Map<string, CounterIndicator>();
  private outlines: Sprite[] = [];
  private hoveredId: string | null = null;
  private selectedId: string | null = null;
  private outlineKey = "";
  private drawnKey = "";
  private elapsedMs = 0;

  constructor(
    /** Sorted by depth, shared with the people. */
    private readonly objects: Container,
    private readonly bubbles: Container,
  ) {}

  get all(): readonly ItemView[] {
    return this.views;
  }

  /** Changes whenever the furniture was drawn again. */
  get layoutKey(): string {
    return this.drawnKey;
  }

  find(itemId: string | null): ItemView | undefined {
    return this.views.find((view) => view.item.id === itemId);
  }

  /** Returns whether anything had to be drawn again. */
  draw(cafe: CafeView, hiddenItemId: string | null): boolean {
    const key = JSON.stringify([cafe.size, cafe.items, hiddenItemId]);
    if (key === this.drawnKey) return false;
    this.drawnKey = key;
    this.clear();
    this.views = buildItemViews(this.objects, cafe.items, hiddenItemId);
    for (const { item, anchor } of this.views) {
      if (item.kind === "stove") this.addBubble(this.stoves, item.id, new StoveIndicator(anchor));
      if (item.kind === "counter") this.addBubble(this.counters, item.id, new CounterIndicator(anchor));
    }
    return true;
  }

  updateBubbles({ stoves, counters }: SceneSnapshot["kitchen"], nowMs: number, calls: SceneView["stoveCalls"]): void {
    for (const stove of stoves) this.stoves.get(stove.id)?.update(stove, nowMs, calls?.[stove.id]);
    for (const counter of counters) this.counters.get(counter.id)?.update(counter);
  }

  setHovered(itemId: string | null): void {
    if (itemId === this.hoveredId) return;
    this.hoveredId = itemId;
    this.updateOutlines();
  }

  setSelected(itemId: string | null): void {
    this.selectedId = itemId;
    this.updateOutlines();
  }

  tick(deltaMs: number): void {
    this.elapsedMs += deltaMs;
    for (const stove of this.stoves.values()) stove.tick(this.elapsedMs);
  }

  clear(): void {
    this.clearOutlines();
    for (const { display } of this.views) display.destroy();
    for (const bubble of [...this.stoves.values(), ...this.counters.values()]) bubble.destroy();
    this.views = [];
    this.stoves.clear();
    this.counters.clear();
  }

  private addBubble<T extends { container: Container }>(map: Map<string, T>, itemId: string, bubble: T): void {
    map.set(itemId, bubble);
    this.bubbles.addChild(bubble.container);
  }

  /** Right behind the art of the item under the mouse and of the selected one. */
  private updateOutlines(): void {
    const key = JSON.stringify([this.drawnKey, this.hoveredId, this.selectedId]);
    if (key === this.outlineKey) return;
    this.clearOutlines();
    this.outlineKey = key;
    for (const { item, display } of this.views) {
      if (!(display instanceof Sprite) || (item.id !== this.selectedId && item.id !== this.hoveredId)) continue;
      const outline = outlineSprite(display, item.id === this.selectedId ? SCENE_COLORS.selection : SCENE_COLORS.hover);
      if (!outline) continue;
      outline.zIndex = display.zIndex - 0.5;
      this.objects.addChild(outline);
      this.outlines.push(outline);
    }
  }

  private clearOutlines(): void {
    for (const outline of this.outlines) outline.destroy();
    this.outlines = [];
    this.outlineKey = "";
  }
}
