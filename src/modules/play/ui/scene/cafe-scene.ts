/**
 * Imperative Pixi scene of the café. Loaded only in the browser (dynamic
 * import from scene-canvas.tsx). It renders a snapshot; it never decides
 * anything about the game.
 */
import { Application, Container, Graphics } from "pixi.js";
import { doorCell } from "@/modules/cafe/client";
import { openEvents } from "@/modules/catalog";
import { crowdAt, reputationStars } from "@/modules/dining/client";
import type { KitchenView } from "@/modules/kitchen/client";
import { servingsOnCounters } from "../../domain/servings";
import { ActorLayer } from "./actors/actor-layer";
import { hallLayout, type HallLayout } from "./actors/hall-layout";
import { Backdrop } from "./backdrop/backdrop";
import { BACKDROP_COLORS } from "./backdrop/colors";
import { doorStyleOf, paintOf } from "./cafe-styles";
import { Camera } from "./camera";
import { SpeechLayer } from "./chat/speech-layer";
import { SCENE_COLORS } from "./colors";
import { Door } from "./door/door";
import { FRAME, isOnDoor } from "./door/door-shape";
import { DoorSign } from "./door/door-sign";
import { DoorView } from "./door/door-view";
import { drawRoom } from "./draw-room";
import { ExpansionLot } from "./expansion-lot";
import { FloatingTexts } from "./floating-texts";
import { FlyingDishes } from "./flying-dishes";
import { drawFloorMarks } from "./floor-marks";
import { minZoom, openingZoom, roomBounds, wholeRoomZoom } from "./framing";
import { GhostView } from "./ghost-view";
import { tileToWorld } from "./iso";
import { ItemLayer } from "./item-layer";
import { Mailbox } from "./mailbox";
import { MessLayer } from "./mess-layer";
import { RoomArt } from "./room-art";
import { SceneInput } from "./scene-input";
import { sceneArt } from "./scene-art";
import { loadSprites, missingSprites } from "./sprites";
import {
  DOOR_ID,
  MAILBOX_ID,
  ME_ID,
  type FloatTone,
  type ItemScreenBox,
  type SceneCallbacks,
  type SceneHandle,
  type SceneSnapshot,
  type SceneView,
} from "./types";
import { zoomPreference } from "./zoom-preference";

const TONE_COLORS: Record<FloatTone, number> = {
  good: SCENE_COLORS.ready,
  info: SCENE_COLORS.terracotta,
};

export class CafeScene implements SceneHandle {
  private readonly world = new Container();
  private readonly backdrop = new Backdrop();
  private readonly room = new Graphics();
  private readonly roomArt = new RoomArt();
  private readonly highlight = new Graphics();
  private readonly objects = new Container({ sortableChildren: true });
  private readonly overlay = new Container();
  private readonly items = new ItemLayer(this.objects, this.overlay);
  private readonly messes = new MessLayer(this.objects);
  private readonly ghost = new GhostView();
  private readonly door = new Door();
  private readonly doorView = new DoorView(this.objects);
  private readonly doorSign = new DoorSign();
  private readonly expansionLot = new ExpansionLot();
  private readonly mailbox = new Mailbox(this.backdrop.layer);
  private readonly input: SceneInput;
  private readonly floaters = new FloatingTexts();
  private readonly flying = new FlyingDishes();
  private readonly speech: SpeechLayer;
  private readonly actors: ActorLayer;
  private readonly camera: Camera;

  private hall: HallLayout | null = null;
  private size = 0;
  /** The café has just been expanded: until the player moves the camera, it shows all of the new room. */
  private showsWholeRoom = false;
  private view: SceneView | null = null;
  private roomKey = "";
  private highlightKey = "";
  private destroyed = false;
  /** What to show once its pictures arrive. */
  private awaited: { snapshot: SceneSnapshot; view: SceneView } | null = null;
  private kitchen: KitchenView | null = null;
  private nowMs = 0;

  /** `first`: the café it opens with, whose pictures it waits for. */
  static async create(host: HTMLElement, callbacks: SceneCallbacks, first: SceneSnapshot): Promise<CafeScene> {
    const app = new Application();
    await Promise.all([
      loadSprites(sceneArt(first, null)),
      app.init({
        resizeTo: host,
        background: BACKDROP_COLORS.road,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
      }),
    ]);
    app.canvas.style.display = "block";
    host.appendChild(app.canvas);
    return new CafeScene(app, callbacks);
  }

  private constructor(
    private readonly app: Application,
    callbacks: SceneCallbacks,
  ) {
    this.speech = new SpeechLayer((lineId) => callbacks.onWordsRead?.(lineId));
    this.objects.addChild(this.ghost.container);
    this.backdrop.marks.addChild(this.expansionLot.container);
    this.overlay.addChild(this.doorSign.container);
    this.world.addChild(
      this.backdrop.container,
      this.room,
      this.roomArt.container,
      this.doorView.frame,
      this.highlight,
      this.messes.floor,
      this.objects,
      this.overlay,
      this.flying.container,
      this.speech.container,
      this.floaters.container,
    );
    app.stage.addChild(this.world);
    this.actors = new ActorLayer(this.objects, this.backdrop, this.door, this.speech, {
      onPaid: (reward, at) => {
        this.floaters.spawnReward(at, reward);
        callbacks.onGuestPaid?.();
      },
      onSettled: (guestId) => callbacks.onGuestSettled?.(guestId),
    });
    this.input = new SceneInput(
      {
        view: () => this.view,
        size: () => this.size,
        items: () => this.items.all,
        isOnGhost: (point) => this.ghost.contains(point),
        neighborAt: this.backdrop.neighborAt,
        messAt: (point) => this.messes.floorMessAt(point),
        meAt: (point) => {
          const sprite = this.actors.me?.sprite;
          return sprite?.isWithinReach(point) ? sprite.container : null;
        },
        isOnPerson: (point) => this.actors.isAnyoneAt(point),
        isSeatTaken: (chairId) => this.actors.isSeatTaken(chairId),
        isOnDoor: (point) => isOnDoor(point, doorCell(this.size)) || this.doorSign.contains(point),
        isOnMailbox: (point) => this.mailbox.contains(point),
        isOnExpansion: (point) => this.expansionLot.contains(point),
        setHovered: (itemId) => this.items.setHovered(itemId),
        setHoveredMess: (messId) => this.messes.setHovered(messId),
        setPointer: (point) => this.actors.setPointer(point),
        setHoveredNeighbor: this.backdrop.setHoveredNeighbor,
        setDoorHovered: (hovered) => this.doorView.setHovered(hovered),
        setMailboxHovered: (hovered) => this.mailbox.setHovered(hovered),
        setExpansionHovered: (hovered) => this.expansionLot.setHovered(hovered),
        setCursor: (cursor) => {
          app.canvas.style.cursor = cursor;
        },
      },
      callbacks,
    );
    this.camera = new Camera(app.canvas, this.world, this.input, zoomPreference.write);
    app.ticker.add(this.tick);
    app.renderer.on("resize", this.onResize);
  }

  /** With pictures still to load, what is on the screen stays until they arrive: nothing is drawn halfway. */
  update(snapshot: SceneSnapshot, nowMs: number, view: SceneView): void {
    if (this.destroyed) return;
    this.nowMs = nowMs;
    const missing = missingSprites(sceneArt(snapshot, view.ghost));
    if (missing.length > 0) {
      this.awaited = { snapshot, view };
      void loadSprites(missing).then(() => {
        // Only the newest: others may have come while these loaded.
        if (this.awaited) this.update(this.awaited.snapshot, this.nowMs, this.awaited.view);
      });
      return;
    }
    this.awaited = null;
    this.show(snapshot, view);
  }

  /** The clock alone: only what is cooking changes with it. */
  setNow(nowMs: number): void {
    this.nowMs = nowMs;
    if (!this.destroyed && this.kitchen && this.view) this.items.updateStoves(this.kitchen, nowMs, this.view);
  }

  private show(snapshot: SceneSnapshot, view: SceneView): void {
    this.view = view;
    this.speech.isCovered = view.isCovered ?? false;
    this.kitchen = snapshot.kitchen;
    this.backdrop.setNeighbors(snapshot.city);
    this.updateRoom(snapshot);
    this.expansionLot.show(snapshot.cafe.size, (view.mode === "play" && snapshot.expansion) || null);
    this.mailbox.show(snapshot.hasMail ?? false);
    if (this.items.draw(snapshot.cafe, view.hiddenItemId)) this.hall = hallLayout(snapshot.cafe.size, snapshot.cafe.items);
    this.messes.show(snapshot.messes ?? [], (itemId) => this.items.find(itemId));
    this.updateOverlay(snapshot, view);
    this.updateFloorMarks(view);
    this.ghost.draw(view.ghost);
    this.updateActors(snapshot);
    this.input.refresh();
    this.items.setSelected(view.selectedItemId);
  }

  floatAtItem = (itemId: string, text: string, tone: FloatTone = "good"): void => {
    const at = this.items.find(itemId)?.anchor ?? this.messes.boxOf(itemId)?.at;
    if (!at || this.destroyed) return;
    this.floaters.spawn({ x: at.x, y: at.y - 34 }, text, TONE_COLORS[tone]);
  };

  flyDish = (stoveId: string, counterId: string, recipeKey: string): void => {
    const from = this.items.find(stoveId)?.anchor;
    const to = this.items.find(counterId)?.anchor;
    if (!from || !to || this.destroyed) return;
    this.flying.spawn(recipeKey, { x: from.x, y: from.y - 18 }, { x: to.x, y: to.y - 6 });
  };

  itemScreenBox = (itemId: string): ItemScreenBox | null => {
    if (itemId === DOOR_ID) return this.doorScreenBox();
    if (itemId === MAILBOX_ID) return this.mailboxScreenBox();
    if (itemId === ME_ID) return this.myScreenBox();
    const view = this.items.find(itemId);
    if (!view || this.destroyed) return this.messScreenBox(itemId);
    const { x, y } = this.camera.toScreen(view.anchor);
    const bounds = view.hitArea.getBounds();
    return { x, top: y, bottom: this.camera.toScreen({ x: 0, y: bounds.y + bounds.height }).y };
  };

  freeSeatNear = (itemId: string): string | null => {
    const item = this.items.find(itemId)?.item;
    return item && !this.destroyed ? this.actors.freeSeatNear(item) : null;
  };

  isDining = (personId: string): boolean => !this.destroyed && this.actors.isDining(personId);

  private messScreenBox(messId: string): ItemScreenBox | null {
    const box = this.destroyed ? null : this.messes.boxOf(messId);
    if (!box) return null;
    const { x, y } = box.at;
    const top = this.camera.toScreen({ x, y: y - box.halfHeight });
    return { x: top.x, top: top.y, bottom: this.camera.toScreen({ x, y: y + box.halfHeight }).y };
  }

  private mailboxScreenBox(): ItemScreenBox | null {
    if (this.destroyed || this.size === 0) return null;
    const { x, top, bottom } = this.mailbox.box;
    const at = this.camera.toScreen({ x, y: top });
    return { x: at.x, top: at.y, bottom: this.camera.toScreen({ x, y: bottom }).y };
  }

  private myScreenBox(): ItemScreenBox | null {
    const box = this.destroyed ? null : this.actors.me?.sprite.box;
    if (!box) return null;
    const at = this.camera.toScreen({ x: box.x, y: box.top });
    return { x: at.x, top: at.y, bottom: this.camera.toScreen({ x: box.x, y: box.bottom }).y };
  }

  /** The sign is part of it: what is shown above the door goes above the sign too. */
  private doorScreenBox(): ItemScreenBox | null {
    if (this.destroyed || this.size === 0) return null;
    const foot = tileToWorld(0, doorCell(this.size).y + 0.5);
    const { x, y } = this.camera.toScreen(foot);
    return { x, top: this.camera.toScreen({ x: foot.x, y: this.doorSign.top ?? foot.y - FRAME.height }).y, bottom: y };
  }

  fitToScreen = (): void => {
    if (this.destroyed || this.size === 0) return;
    const { width, height } = this.app.screen;
    const viewport = { width, height };
    const zoom = this.showsWholeRoom ? wholeRoomZoom(this.size, viewport) : openingZoom(this.size, viewport, zoomPreference.read());
    this.camera.frame(roomBounds(this.size), { viewport, zoom, minZoom: minZoom(viewport) });
  };

  /** Turning the phone does not undo where the player left the camera. */
  private onResize = (): void => {
    const { width, height } = this.app.screen;
    if (this.camera.wasMoved) this.camera.resize({ width, height }, minZoom({ width, height }));
    else this.fitToScreen();
  };

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.app.ticker.remove(this.tick);
    this.app.renderer.off("resize", this.onResize);
    this.camera.destroy();
    this.actors.destroy();
    this.items.clear();
    this.floaters.destroy();
    this.flying.destroy();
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
    this.doorSign.place(door);
    const resized = cafe.size !== this.size;
    const expanded = this.size > 0 && cafe.size > this.size;
    this.size = cafe.size;
    if (!resized) return;
    this.showsWholeRoom = expanded;
    this.mailbox.place(cafe.size);
    this.camera.setLimits(this.backdrop.draw(cafe.size, door.y));
    this.fitToScreen();
  }

  /** Bubbles and the door's sign: they would cover the furniture being edited. */
  private updateOverlay({ kitchen, dining }: SceneSnapshot, view: SceneView): void {
    this.overlay.visible = view.mode === "play";
    // Before the first customer ever, the café is only about to open.
    this.doorSign.show(servingsOnCounters(kitchen) === 0 && dining.customersServedTotal > 0);
    this.items.updateBubbles(kitchen, this.nowMs, view);
  }

  private updateFloorMarks(view: SceneView): void {
    const key = JSON.stringify([this.items.layoutKey, view.mode, view.selectedItemId, view.ghost, view.seatMarks]);
    if (key === this.highlightKey) return;
    this.highlightKey = key;
    drawFloorMarks(this.highlight, this.size, view, this.items.find(view.selectedItemId)?.item ?? null);
  }

  private updateActors(snapshot: SceneSnapshot): void {
    if (!this.hall) return;
    this.actors.setHidden(this.view?.mode !== "play");
    const { cafe, kitchen, dining, guests, people } = snapshot;
    this.actors.setMood({
      layout: this.hall,
      door: doorCell(cafe.size),
      stars: reputationStars(dining.reputation),
      charm: cafe.decor.points / 1_000,
      waiters: dining.waiters,
      dishKeys: kitchen.counters.flatMap(({ recipeKey, servings }) => (recipeKey && servings > 0 ? [recipeKey] : [])),
      isBrandNew: crowdAt(dining.customersServedTotal) === crowdAt(0),
      eventTalk: openEvents(this.nowMs).flatMap(({ talk }) => talk ?? []),
    });
    this.actors.queueGuests(guests);
    this.actors.setPeople(people);
  }

  private tick = (ticker: { deltaMS: number }): void => {
    const delta = Math.min(ticker.deltaMS, 100);
    this.items.tick(delta);
    this.messes.tick(delta);
    this.mailbox.tick(delta);
    this.floaters.tick(delta);
    this.flying.tick(delta);
    this.backdrop.tick(delta, this.world.scale.x);
    this.actors.tick(delta);
    // The character may walk under the mouse, or away from it.
    if (this.actors.me?.walker.arrived === false) this.input.refresh();
    this.input.followPeople();
    this.speech.tick(this.world.scale.x, delta);
    // While editing, the people are away and the leaf would cover the floor.
    this.doorView.setOpenness(this.view?.mode === "play" ? this.door.openness : 0);
    this.ghost.tick(delta);
  };
}
