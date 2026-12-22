/**
 * Imperative Pixi scene of the café. Loaded only in the browser (dynamic
 * import from scene-canvas.tsx). It renders a snapshot; it never decides
 * anything about the game.
 */
import { Application, Container, Graphics } from "pixi.js";
import { findRecipe, findSurface, SURFACES } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/snapshot";
import { ActorLayer } from "./actors/actor-layer";
import { hallLayout, type HallLayout } from "./actors/hall-layout";
import { Camera } from "./camera";
import { SCENE_COLORS } from "./colors";
import { CounterIndicator } from "./counter-indicator";
import { drawFurniture, furnitureShape } from "./draw-furniture";
import { doorCell, drawRoom, WALL_HEIGHT } from "./draw-room";
import { FloatingTexts } from "./floating-texts";
import { areaPolygon, isInsideGrid, TILE_WIDTH, worldToTile, type Cell, type Point } from "./iso";
import { buildItemViews, itemAt, type ItemView } from "./item-views";
import { StoveIndicator } from "./stove-indicator";
import type { FloatTone, SceneCallbacks, SceneGhost, SceneHandle, SceneMode, SceneView } from "./types";

const TONE_COLORS: Record<FloatTone, number> = {
  good: SCENE_COLORS.ready,
  info: SCENE_COLORS.terracotta,
  bad: SCENE_COLORS.ghostBad,
};

export class CafeScene implements SceneHandle {
  private readonly world = new Container();
  private readonly room = new Graphics();
  private readonly highlight = new Graphics();
  private readonly objects = new Container({ sortableChildren: true });
  private readonly overlay = new Container();
  private readonly ghost = new Graphics();
  private readonly floaters = new FloatingTexts();
  private readonly actors: ActorLayer;
  private readonly camera: Camera;

  private items: ItemView[] = [];
  private stoves = new Map<string, StoveIndicator>();
  private counters = new Map<string, CounterIndicator>();
  private hall: HallLayout | null = null;
  private lastSnapshot: GameSnapshot | null = null;
  private size = 0;
  private mode: SceneMode = "play";
  private roomKey = "";
  private layoutKey = "";
  private highlightKey = "";
  private hoverKey = "";
  private elapsedMs = 0;
  private destroyed = false;

  static async create(host: HTMLElement, callbacks: SceneCallbacks): Promise<CafeScene> {
    const app = new Application();
    await app.init({
      resizeTo: host,
      background: SCENE_COLORS.background,
      antialias: true,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
    });
    app.canvas.style.display = "block";
    host.appendChild(app.canvas);
    return new CafeScene(app, callbacks);
  }

  private constructor(
    private readonly app: Application,
    private readonly callbacks: SceneCallbacks,
  ) {
    this.objects.addChild(this.ghost);
    this.world.addChild(this.room, this.highlight, this.objects, this.overlay, this.floaters.container);
    app.stage.addChild(this.world);
    this.actors = new ActorLayer(this.objects);
    this.camera = new Camera(app.canvas, this.world, { onTap: this.handleTap, onHover: this.handleHover });
    app.ticker.add(this.tick);
    app.renderer.on("resize", this.fitToScreen);
  }

  update(snapshot: GameSnapshot, nowMs: number, view: SceneView): void {
    if (this.destroyed) return;
    if (view.mode !== this.mode) this.hoverKey = "";
    this.mode = view.mode;
    this.updateRoom(snapshot);
    this.updateItems(snapshot, view);
    this.updateIndicators(snapshot, nowMs);
    this.updateHighlights(view);
    this.drawGhost(view.ghost);
    this.updateActors(snapshot);
  }

  floatAtItem = (itemId: string, text: string, tone: FloatTone = "good"): void => {
    const view = this.items.find((v) => v.item.id === itemId);
    if (!view || this.destroyed) return;
    this.floaters.spawn({ x: view.anchor.x, y: view.anchor.y - 34 }, text, TONE_COLORS[tone]);
  };

  fitToScreen = (): void => {
    if (this.destroyed || this.size === 0) return;
    const half = (this.size * TILE_WIDTH) / 2;
    this.camera.fit(
      { minX: -half, maxX: half, minY: -WALL_HEIGHT, maxY: this.size * (TILE_WIDTH / 2) },
      { width: this.app.screen.width, height: this.app.screen.height },
    );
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

  private updateRoom({ cafe }: GameSnapshot): void {
    const key = `${cafe.size}|${cafe.floorKey}|${cafe.wallKey}`;
    if (key === this.roomKey) return;
    this.roomKey = key;
    const floor = findSurface(cafe.floorKey) ?? SURFACES.find((s) => s.kind === "floor");
    const wall = findSurface(cafe.wallKey) ?? SURFACES.find((s) => s.kind === "wall");
    if (floor && wall) drawRoom(this.room, { size: cafe.size, floor, wall });
    const resized = cafe.size !== this.size;
    this.size = cafe.size;
    if (resized) this.fitToScreen();
  }

  private updateItems({ cafe }: GameSnapshot, view: SceneView): void {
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
    for (const view of this.items) view.graphics.destroy();
    for (const indicator of [...this.stoves.values(), ...this.counters.values()]) indicator.destroy();
    this.items = [];
    this.stoves.clear();
    this.counters.clear();
  }

  private updateIndicators({ kitchen }: GameSnapshot, nowMs: number): void {
    this.overlay.alpha = this.mode === "play" ? 1 : 0.45;
    for (const stove of kitchen.stoves) this.stoves.get(stove.id)?.update(stove, nowMs);
    for (const counter of kitchen.counters) this.counters.get(counter.id)?.update(counter);
  }

  private updateHighlights(view: SceneView): void {
    const key = JSON.stringify([this.layoutKey, view.mode, view.selectedItemId, view.ghost]);
    if (key === this.highlightKey) return;
    this.highlightKey = key;
    const g = this.highlight.clear();

    if (view.mode !== "play") {
      for (let x = 0; x < this.size; x++) {
        for (let y = 0; y < this.size; y++) g.poly(areaPolygon(x, y)).stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.15 });
      }
    }
    const selected = this.items.find((v) => v.item.id === view.selectedItemId);
    if (selected) {
      const b = selected.shape.bounds;
      g.poly(areaPolygon(b.x, b.y, b.width, b.depth)).fill({ color: SCENE_COLORS.selection, alpha: 0.35 }).stroke({ width: 3, color: SCENE_COLORS.selection });
    }
    const ghostShape = view.ghost && furnitureShape(view.ghost);
    if (view.ghost && ghostShape) {
      const b = ghostShape.bounds;
      const color = view.ghost.valid ? SCENE_COLORS.ghostOk : SCENE_COLORS.ghostBad;
      g.poly(areaPolygon(b.x, b.y, b.width, b.depth)).fill({ color, alpha: 0.45 }).stroke({ width: 2, color });
    }
  }

  private drawGhost(ghost: SceneGhost | null): void {
    this.ghost.clear();
    const shape = ghost && furnitureShape(ghost);
    if (!ghost || !shape) return;
    drawFurniture(this.ghost, ghost, shape);
    this.ghost.alpha = ghost.valid ? 0.75 : 0.5;
    this.ghost.zIndex = shape.depth * 10 + 8;
  }

  private updateActors(snapshot: GameSnapshot): void {
    if (!this.hall) return;
    const { cafe, kitchen, dining, lastSync } = snapshot;
    const filled = kitchen.counters.filter((c) => c.servings > 0 && c.recipeKey);
    this.actors.setMood({
      layout: this.hall,
      door: doorCell(cafe.size),
      waiterCount: dining.waiters.length,
      dishColors: filled.flatMap((c) => findRecipe(c.recipeKey ?? "")?.visual.color ?? []),
    });
    // update() runs on every clock tick; each snapshot's sync is replayed once.
    if (snapshot === this.lastSnapshot) return;
    this.lastSnapshot = snapshot;
    this.actors.queueVisits({ served: lastSync.customersServed, missed: lastSync.customersMissed });
  }

  private tick = (ticker: { deltaMS: number }): void => {
    const delta = Math.min(ticker.deltaMS, 100);
    this.elapsedMs += delta;
    for (const stove of this.stoves.values()) stove.tick(this.elapsedMs);
    this.floaters.tick(delta);
    this.actors.tick(delta);
  };

  private handleTap = (screen: Point, world: Point): void => {
    const cell = worldToTile(world);
    if (this.mode === "place") {
      if (!isInsideGrid(cell, this.size)) return;
      this.emitHover(cell);
      this.callbacks.onTileClick(cell, screen);
      return;
    }
    const item = itemAt(this.items, world);
    if (item) this.callbacks.onItemClick(item.item.id, screen);
    else if (isInsideGrid(cell, this.size)) this.callbacks.onTileClick(cell, screen);
  };

  private handleHover = (world: Point | null): void => {
    if (this.mode !== "place") return;
    const cell = world ? worldToTile(world) : null;
    this.emitHover(cell && isInsideGrid(cell, this.size) ? cell : null);
  };

  private emitHover(cell: Cell | null): void {
    const key = cell ? `${cell.x},${cell.y}` : "";
    if (key === this.hoverKey) return;
    this.hoverKey = key;
    this.callbacks.onPointerTile(cell);
  }
}
