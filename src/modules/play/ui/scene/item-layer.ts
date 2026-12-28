import { Sprite, type Container } from "pixi.js";
import type { CafeView } from "@/modules/cafe/client";
import { isTrophy } from "@/modules/catalog";
import { stoveStatusAt, type KitchenView } from "@/modules/kitchen/client";
import { blinkOf } from "./blink";
import { SCENE_COLORS } from "./colors";
import { CounterIndicator } from "./counter-indicator";
import { buildItemViews, type ItemView } from "./item-views";
import { OfferPill, offerSpot } from "./offer-pill";
import { outlineSprite } from "./sprites";
import { StoveIndicator } from "./stove-indicator";
import { TROPHY_RIM } from "./trophy-rim";
import type { SceneView } from "./types";

/** The placed furniture: its art, the bubbles over stoves and counters, the offers of what the player holds, and the outline of the ones that stand out. */
export class ItemLayer {
  private views: ItemView[] = [];
  private stoves = new Map<string, StoveIndicator>();
  private counters = new Map<string, CounterIndicator>();
  private offers = new Map<string, OfferPill>();
  private blinks: ((elapsedMs: number) => void)[] = [];
  private outlines: Sprite[] = [];
  /** The player's own stoves with nothing on them. */
  private freeStoveIds: readonly string[] = [];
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
    this.blinks = this.views.flatMap(({ display, shape }) => blinkOf(display, shape.furniture) ?? []);
    for (const { item, anchor } of this.views) {
      if (item.kind === "stove") this.addBubble(this.stoves, item.id, new StoveIndicator(anchor));
      if (item.kind === "counter") this.addBubble(this.counters, item.id, new CounterIndicator(anchor));
    }
    return true;
  }

  updateBubbles(kitchen: KitchenView, nowMs: number, view: SceneView): void {
    const { offers = {} } = view;
    this.updateStoves(kitchen, nowMs, view);
    for (const counter of kitchen.counters) this.counters.get(counter.id)?.update(counter, counter.id in offers);
    this.showOffers(offers);
  }

  updateStoves({ stoves }: KitchenView, nowMs: number, { stoveCalls: calls, marksFreeStoves }: SceneView): void {
    for (const stove of stoves) {
      this.stoves.get(stove.id)?.update(stove, nowMs, calls?.[stove.id]);
      const view = this.find(stove.id);
      if (view) view.hasBubble = stoveStatusAt(stove, nowMs) !== "empty";
    }
    const freeIds = marksFreeStoves ? stoves.flatMap((stove) => (stoveStatusAt(stove, nowMs) === "empty" ? [stove.id] : [])) : [];
    // The clock ticks a few times a second: only a change is worth looking at every outline again.
    if (freeIds.join() === this.freeStoveIds.join()) return;
    this.freeStoveIds = freeIds;
    this.updateOutlines();
  }

  private showOffers(offers: NonNullable<SceneView["offers"]>): void {
    for (const [itemId, pill] of this.offers) {
      if (itemId in offers) continue;
      pill.destroy();
      this.offers.delete(itemId);
    }
    for (const [itemId, text] of Object.entries(offers)) {
      const view = this.find(itemId);
      if (!view) continue;
      if (!this.offers.has(itemId)) this.addBubble(this.offers, itemId, new OfferPill(offerSpot(view)));
      this.offers.get(itemId)?.show(text);
    }
    this.updateOutlines();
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
    for (const bubble of [...this.stoves.values(), ...this.offers.values()]) bubble.tick(this.elapsedMs);
    for (const blink of this.blinks) blink(this.elapsedMs);
  }

  clear(): void {
    this.clearOutlines();
    for (const { display } of this.views) display.destroy();
    for (const bubble of [...this.stoves.values(), ...this.counters.values(), ...this.offers.values()]) bubble.destroy();
    this.views = [];
    this.blinks = [];
    this.stoves.clear();
    this.counters.clear();
    this.offers.clear();
  }

  private addBubble<T extends { container: Container }>(map: Map<string, T>, itemId: string, bubble: T): void {
    map.set(itemId, bubble);
    this.bubbles.addChild(bubble.container);
  }

  /** Right behind the art of the item under the mouse, of the selected one, of those with an offer and of the free stoves; and, always, of every trophy. */
  private updateOutlines(): void {
    const key = JSON.stringify([this.drawnKey, this.hoveredId, this.selectedId, [...this.offers.keys()], this.freeStoveIds]);
    if (key === this.outlineKey) return;
    this.clearOutlines();
    this.outlineKey = key;
    for (const { item, display } of this.views) {
      const isMarked = item.id === this.selectedId || this.offers.has(item.id);
      const standsOut = isMarked || item.id === this.hoveredId;
      const isPrize = isTrophy(item.furnitureKey);
      const isFreeStove = this.freeStoveIds.includes(item.id);
      if (!(display instanceof Sprite) || !(standsOut || isPrize || isFreeStove)) continue;
      const outline = isPrize
        ? outlineSprite(display, TROPHY_RIM.color, standsOut ? TROPHY_RIM.hoverWidth : TROPHY_RIM.width)
        : outlineSprite(display, isMarked ? SCENE_COLORS.selection : standsOut ? SCENE_COLORS.hover : SCENE_COLORS.freeStove);
      if (!outline) continue;
      // Faded while it is being moved: the ghost shows where it goes.
      outline.alpha = display.alpha;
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
