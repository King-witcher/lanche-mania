/**
 * Imperative Pixi scene of the café. Loaded only in the browser (dynamic
 * import from scene-canvas.tsx). It renders a snapshot; it never decides
 * anything about the game.
 */
import { Application, Container, Graphics, Sprite } from "pixi.js";
import { doorCell } from "@/modules/cafe/client";
import { MAX_CAFE_SIZE } from "@/modules/catalog";
import { ActorLayer } from "./actors/actor-layer";
import { hallLayout, type HallLayout } from "./actors/hall-layout";
import { Backdrop } from "./backdrop/backdrop";
import { BACKDROP_COLORS } from "./backdrop/colors";
import { doorStyleOf, paintOf } from "./cafe-styles";
import { Camera } from "./camera";
import { SpeechLayer } from "./chat/speech-layer";
import { SCENE_COLORS } from "./colors";
import { CounterIndicator } from "./counter-indicator";
import { Door } from "./door/door";
import { DoorView } from "./door/door-view";
import { drawRoom, WALL_HEIGHT } from "./draw-room";
import { FloatingTexts } from "./floating-texts";
import { drawFloorMarks } from "./floor-marks";
import { GhostView } from "./ghost-view";
import { TILE_WIDTH } from "./iso";
import { buildItemViews, type ItemView } from "./item-views";
import { RoomArt } from "./room-art";
import { SceneInput } from "./scene-input";
import { loadSprites, outlineSprite } from "./sprites";
import { StoveIndicator } from "./stove-indicator";
import type { FloatTone, ItemScreenBox, SceneCallbacks, SceneHandle, SceneSnapshot, SceneView } from "./types";

const TONE_COLORS: Record<FloatTone, number> = {
  good: SCENE_COLORS.ready,
  info: SCENE_COLORS.terracotta,
  bad: SCENE_COLORS.ghostBad,
};

const roomBounds = (size: number) => {
  const half = (size * TILE_WIDTH) / 2;
  return { minX: -half, maxX: half, minY: -WALL_HEIGHT, maxY: half };
};

export class CafeScene implements SceneHandle {
  private readonly world = new Container();
  private readonly backdrop = new Backdrop();
  private readonly room = new Graphics();
  private readonly roomArt = new RoomArt();
  private readonly highlight = new Graphics();
  private readonly objects = new Container({ sortableChildren: true });
  private readonly overlay = new Container();
  private readonly ghost = new GhostView();
  private readonly door = new Door();
  private readonly doorView = new DoorView(this.objects);
  private readonly input: SceneInput;
  private readonly floaters = new FloatingTexts();
  private readonly speech = new SpeechLayer();
  private readonly actors: ActorLayer;
  private readonly camera: Camera;

  private items: ItemView[] = [];
  private stoves = new Map<string, StoveIndicator>();
  private counters = new Map<string, CounterIndicator>();
  private hall: HallLayout | null = null;
  private size = 0;
  private view: SceneView | null = null;
  private hoveredId: string | null = null;
  private roomKey = "";
  private layoutKey = "";
  private highlightKey = "";
  private outlineKey = "";
  private outlines: Sprite[] = [];
  private elapsedMs = 0;
  private destroyed = false;

  /** `missedShown`: the `missed` total an earlier scene of this screen already acted out. */
  static async create(host: HTMLElement, callbacks: SceneCallbacks, missedShown: number): Promise<CafeScene> {
    const app = new Application();
    await Promise.all([loadSprites(), app.init({
      resizeTo: host,
      background: BACKDROP_COLORS.road,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
    })]);
    app.canvas.style.display = "block";
    host.appendChild(app.canvas);
    return new CafeScene(app, callbacks, missedShown);
  }

  private constructor(
    private readonly app: Application,
    callbacks: SceneCallbacks,
    missedShown: number,
  ) {
    this.objects.addChild(this.ghost.container);
    this.world.addChild(this.backdrop.container, this.room, this.roomArt.container, this.doorView.frame, this.highlight, this.objects, this.overlay, this.speech.container, this.floaters.container);
    app.stage.addChild(this.world);
    this.actors = new ActorLayer(this.objects, this.backdrop, this.door, this.speech, {
      onPaid: (reward, at) => this.floaters.spawnReward(at, reward),
      onNoFood: (at) => this.floaters.spawn(at, "Sem comida!", TONE_COLORS.bad),
      onSettled: (guestId) => callbacks.onGuestSettled?.(guestId),
    }, missedShown);
    this.input = new SceneInput(
      {
        view: () => this.view,
        size: () => this.size,
        items: () => this.items,
        isOnGhost: (point) => this.ghost.contains(point),
        neighborAt: this.backdrop.neighborAt,
        setHovered: this.setHovered,
        setPointer: (point) => this.actors.setPointer(point),
        setHoveredNeighbor: this.backdrop.setHoveredNeighbor,
        setCursor: (cursor) => {
          app.canvas.style.cursor = cursor;
        },
      },
      callbacks,
    );
    this.camera = new Camera(app.canvas, this.world, this.input);
    app.ticker.add(this.tick);
    app.renderer.on("resize", this.fitToScreen);
  }

  update(snapshot: SceneSnapshot, nowMs: number, view: SceneView): void {
    if (this.destroyed) return;
    this.view = view;
    this.backdrop.setNeighbors(snapshot.city);
    this.updateRoom(snapshot);
    this.updateItems(snapshot, view);
    this.updateIndicators(snapshot, nowMs);
    this.updateFloorMarks(view);
    this.ghost.draw(view.ghost);
    this.updateActors(snapshot);
    this.input.refresh();
    this.updateOutlines();
  }

  floatAtItem = (itemId: string, text: string, tone: FloatTone = "good"): void => {
    const view = this.items.find((v) => v.item.id === itemId);
    if (!view || this.destroyed) return;
    this.floaters.spawn({ x: view.anchor.x, y: view.anchor.y - 34 }, text, TONE_COLORS[tone]);
  };

  itemScreenBox = (itemId: string): ItemScreenBox | null => {
    const view = this.items.find((v) => v.item.id === itemId);
    if (!view || this.destroyed) return null;
    const { x, y } = this.camera.toScreen(view.anchor);
    const bounds = view.hitArea.getBounds();
    return { x, top: y, bottom: this.camera.toScreen({ x: 0, y: bounds.y + bounds.height }).y };
  };

  fitToScreen = (): void => {
    if (this.destroyed || this.size === 0) return;
    const { width, height } = this.app.screen;
    // However small the café is, the player can zoom out to the same city.
    this.camera.fit(roomBounds(this.size), { width, height }, { widest: roomBounds(MAX_CAFE_SIZE) });
  };

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.app.ticker.remove(this.tick);
    this.app.renderer.off("resize", this.fitToScreen);
    this.camera.destroy();
    this.actors.destroy();
    this.clearItems();
    this.floaters.destroy();
    this.app.destroy({ removeView: true }, { children: true });
  }

  private updateRoom({ cafe }: SceneSnapshot): void {
    const key = `${cafe.size}|${cafe.floorKey}|${cafe.wallKey}|${cafe.doorKey}`;
    if (key === this.roomKey) return;
    this.roomKey = key;
    const floor = paintOf("floor", cafe.floorKey);
    const wall = paintOf("wall", cafe.wallKey);
    if (floor && wall) {
      const room = { size: cafe.size, floor, wall };
      drawRoom(this.room, room);
      this.roomArt.draw(room);
    }
    const door = doorCell(cafe.size);
    this.doorView.place(door, doorStyleOf(cafe.doorKey));
    const resized = cafe.size !== this.size;
    this.size = cafe.size;
    if (!resized) return;
    this.camera.setLimits(this.backdrop.draw(cafe.size, door.y));
    this.fitToScreen();
  }

  private updateItems({ cafe }: SceneSnapshot, view: SceneView): void {
    const key = JSON.stringify([cafe.size, cafe.items, view.hiddenItemId]);
    if (key === this.layoutKey) return;
    this.layoutKey = key;
    this.clearItems();
    this.items = buildItemViews(this.objects, cafe.items, view.hiddenItemId);
    for (const item of this.items) {
      if (item.item.kind === "stove") this.addIndicator(this.stoves, item, new StoveIndicator(item.anchor));
      if (item.item.kind === "counter") this.addIndicator(this.counters, item, new CounterIndicator(item.anchor));
    }
    this.hall = hallLayout(cafe.size, cafe.items);
  }

  private addIndicator<T extends { container: Container }>(map: Map<string, T>, item: ItemView, indicator: T): void {
    map.set(item.item.id, indicator);
    this.overlay.addChild(indicator.container);
  }

  private clearItems(): void {
    this.clearOutlines();
    for (const view of this.items) view.display.destroy();
    for (const indicator of [...this.stoves.values(), ...this.counters.values()]) indicator.destroy();
    this.items = [];
    this.stoves.clear();
    this.counters.clear();
  }

  private updateIndicators({ kitchen }: SceneSnapshot, nowMs: number): void {
    // Bubbles would cover the furniture being edited.
    this.overlay.visible = this.view?.mode === "play";
    for (const stove of kitchen.stoves) {
      this.stoves.get(stove.id)?.update(stove, nowMs, this.view?.stoveCalls?.[stove.id]);
    }
    for (const counter of kitchen.counters) this.counters.get(counter.id)?.update(counter);
  }

  private updateFloorMarks(view: SceneView): void {
    const key = JSON.stringify([this.layoutKey, view.mode, view.selectedItemId, view.ghost, view.seatMarks]);
    if (key === this.highlightKey) return;
    this.highlightKey = key;
    const selected = this.items.find((v) => v.item.id === view.selectedItemId);
    drawFloorMarks(this.highlight, this.size, view, selected?.item ?? null);
  }

  private setHovered = (itemId: string | null): void => {
    if (itemId === this.hoveredId) return;
    this.hoveredId = itemId;
    this.updateOutlines();
  };

  /** Outlines the item under the mouse and the selected one, right behind their art. */
  private updateOutlines(): void {
    const selectedId = this.view?.selectedItemId ?? null;
    const key = JSON.stringify([this.layoutKey, this.hoveredId, selectedId]);
    if (key === this.outlineKey) return;
    this.clearOutlines();
    this.outlineKey = key;
    for (const { item, display } of this.items) {
      if (!(display instanceof Sprite) || (item.id !== selectedId && item.id !== this.hoveredId)) continue;
      const outline = outlineSprite(display, item.id === selectedId ? SCENE_COLORS.selection : SCENE_COLORS.hover);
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

  private updateActors(snapshot: SceneSnapshot): void {
    if (!this.hall) return;
    this.actors.setHidden(this.view?.mode !== "play");
    const { cafe, kitchen, dining, guests, missed } = snapshot;
    const filled = kitchen.counters.filter((c) => c.servings > 0 && c.recipeKey);
    this.actors.setMood({
      layout: this.hall,
      door: doorCell(cafe.size),
      waiters: dining.waiters,
      dishKeys: filled.flatMap((c) => (c.recipeKey ? [c.recipeKey] : [])),
    });
    this.actors.queueGuests(guests);
    this.actors.queueMissed(missed);
  }

  private tick = (ticker: { deltaMS: number }): void => {
    const delta = Math.min(ticker.deltaMS, 100);
    this.elapsedMs += delta;
    for (const stove of this.stoves.values()) stove.tick(this.elapsedMs);
    this.floaters.tick(delta);
    this.backdrop.tick(delta, this.world.scale.x);
    this.actors.tick(delta);
    this.speech.tick(this.world.scale.x);
    // While editing, the people are away and the leaf would cover the floor.
    this.doorView.setOpenness(this.view?.mode === "play" ? this.door.openness : 0);
    this.ghost.tick(delta);
  };
}
