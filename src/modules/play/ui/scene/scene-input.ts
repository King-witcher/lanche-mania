import { findFurniture } from "@/modules/catalog";
import { footprint, isWallPiece } from "@/modules/cafe/client";
import type { CameraHandlers, PointerKind } from "./camera";
import { isInsideGrid, worldToFloor, worldToTile, type Cell, type Point } from "./iso";
import { isOnItem, itemAt, itemDrawnAt, type ItemView } from "./item-views";
import { WALL_HEIGHT } from "./wall-line";
import { footprintCenter, isNearGrid, snapToGrid } from "./snap";
import { alongWall, isOnWalls, snapToWall } from "./snap-wall";
import { DOOR_ID, MAILBOX_ID, ME_ID, type SceneCallbacks, type SceneGhost, type SceneView } from "./types";

/** What the input needs to know about the scene at the moment of an event. */
export type InputTarget = {
  view: () => SceneView | null;
  size: () => number;
  items: () => readonly ItemView[];
  isOnGhost: (point: Point) => boolean;
  /** The neighbor whose café in the city is under a world point. */
  neighborAt: (point: Point) => string | null;
  /** The mess on the floor under a world point, by its scene id. */
  messAt: (point: Point) => string | null;
  /** The player's own character, when it is under a world point. */
  meAt: (point: Point) => { zIndex: number } | null;
  /** Somebody is drawn under a world point. */
  isOnPerson: (point: Point) => boolean;
  isSeatTaken: (chairId: string) => boolean;
  isOnDoor: (point: Point) => boolean;
  isOnMailbox: (point: Point) => boolean;
  /** The ground of the expansion on offer; false when there is none. */
  isOnExpansion: (point: Point) => boolean;
  setHovered: (itemId: string | null) => void;
  setHoveredMess: (messId: string | null) => void;
  /** Where the mouse is over the world; null when it is away. */
  setPointer: (point: Point | null) => void;
  setHoveredNeighbor: (neighborId: string | null) => void;
  setDoorHovered: (hovered: boolean) => void;
  setMailboxHovered: (hovered: boolean) => void;
  setExpansionHovered: (hovered: boolean) => void;
  setCursor: (cursor: string) => void;
};

/** World pixels between the points a sweep looks at: well under the size of a bubble. */
const SWEEP_STEP = 8;

type Grabbed = Pick<SceneGhost, "furnitureKey" | "x" | "y" | "rotation">;

/**
 * Turns pointer gestures into scene events, by mode:
 * - play: click an item, a mess, the player's own character, the door, the mailbox, the floor, the ground of the next expansion
 *   or a neighbor's café in the city;
 *   right click opens the menu of an item; a drag that starts on a stove to empty sweeps the others;
 * - edit: click selects, right click turns, drag carries an item. With a finger
 *   only the selected item is carried, so dragging elsewhere still pans;
 * - place: the ghost follows the mouse and a click confirms. With a finger, a
 *   tap or a drag moves it and a tap on the ghost confirms.
 *
 * With `lookOnly` there are none: a drag still pans, and the mouse finds nothing.
 */
export class SceneInput implements CameraHandlers {
  /** What the current press would carry if it becomes a drag. */
  private candidate: ItemView | null = null;
  private grabbed: Grabbed | null = null;
  /** Where a sweep over the stoves is now. */
  private sweepingAt: Point | null = null;
  private pointerKind: PointerKind = "mouse";
  private grabOffset: Point = { x: 0, y: 0 };
  private lastHover: Point | null = null;
  private hoveredId: string | null = null;
  private hoveredItem: ItemView | null = null;

  constructor(
    private readonly target: InputTarget,
    private readonly callbacks: SceneCallbacks,
  ) {}

  onTap = (screen: Point, world: Point, kind: PointerKind): void => {
    if (this.isLookOnly) return;
    if (this.mode === "place") return this.tapWhilePlacing(world, kind);
    if (this.isMeUnder(world)) return this.callbacks.onMeClick?.();
    const messId = this.messUnder(world);
    if (messId) return this.callbacks.onItemClick(messId, screen);
    const item = this.itemUnder(world);
    const cell = worldToTile(world);
    const door = !item && this.isDoorUnder(world);
    const mailbox = !item && !door && this.isMailboxUnder(world);
    const expansion = !item && !door && !mailbox && this.target.isOnExpansion(world);
    const neighborId = item || door || mailbox || expansion ? null : this.neighborUnder(world);
    if (door) this.callbacks.onDoorClick?.();
    else if (mailbox) this.callbacks.onMailboxClick?.();
    else if (expansion) this.callbacks.onExpansionClick?.();
    else if (neighborId) this.callbacks.onNeighborClick?.(neighborId);
    else if (item) this.callbacks.onItemClick(item.item.id, screen);
    else if (this.mode === "edit" || isInsideGrid(cell, this.target.size())) this.callbacks.onTileClick(cell, screen);
  };

  onSecondaryTap = (world: Point): void => {
    if (this.isLookOnly) return;
    if (this.mode === "place") return this.callbacks.onEdit?.({ type: "rotate", itemId: null });
    const itemId = this.itemUnder(world)?.item.id;
    if (!itemId) return;
    if (this.mode === "edit") this.callbacks.onEdit?.({ type: "rotate", itemId });
    else this.callbacks.onItemMenu?.(itemId);
  };

  canGrab = (world: Point, kind: PointerKind): boolean => {
    this.pointerKind = kind;
    this.candidate = null;
    if (this.mode === "place") return kind === "touch" && this.target.isOnGhost(world);
    if (this.mode === "play" && !this.isLookOnly) return this.isSweepable(this.itemUnder(world));
    if (this.mode !== "edit") return false;
    this.candidate = kind === "touch" ? this.selectedUnder(world) : this.itemUnder(world);
    return this.candidate !== null;
  };

  onGrabStart = (world: Point): void => {
    if (this.mode === "play") {
      this.sweepingAt = world;
      this.target.setHovered(null);
      this.tellHovered(null);
      return this.sweepTo(world);
    }
    const ghost = this.target.view()?.ghost ?? null;
    const item = ghost ? null : this.candidate;
    this.grabbed = ghost ?? item?.item ?? null;
    if (!this.grabbed) return;
    this.grabOffset = grabOffsetOf(this.grabbed, world);
    this.target.setHovered(null);
    this.target.setCursor("grabbing");
    if (item) this.callbacks.onEdit?.({ type: "grab", itemId: item.item.id });
  };

  onGrabMove = (world: Point): void => {
    if (this.sweepingAt) return this.sweepTo(world);
    this.lastHover = this.pointerKind === "mouse" ? world : null;
    if (this.grabbed) this.moveGhost(world, this.grabbed, this.grabOffset);
  };

  onGrabEnd = (dropped: boolean): void => {
    this.sweepingAt = null;
    if (!this.grabbed) return;
    this.grabbed = null;
    this.callbacks.onEdit?.({ type: dropped ? "drop" : "grab-cancel" });
    this.refresh();
  };

  onHover = (world: Point | null): void => {
    this.lastHover = world;
    this.target.setPointer(this.isLookOnly ? null : world);
    const ghost = this.target.view()?.ghost;
    if (world && ghost && this.isWithinReach(world, ghost)) this.moveGhost(world, ghost);
    this.refresh();
  };

  /** Outline and cursor for what is under the mouse now; also called when the scene changes under it. */
  refresh = (): void => {
    if (this.grabbed || this.sweepingAt) return;
    const at = this.hoverPoint;
    const isOnMe = at !== null && this.isMeUnder(at);
    const messId = at && !isOnMe ? this.messUnder(at) : null;
    this.target.setHoveredMess(messId);
    if (isOnMe) return this.hoverOnly(ME_ID);
    if (messId) return this.hoverOnly(messId);
    const item = at && this.mode !== "place" ? this.itemUnder(at) : null;
    const door = at !== null && !item && this.isDoorUnder(at);
    const mailbox = at !== null && !item && !door && this.isMailboxUnder(at);
    const expansion = at !== null && !item && !door && !mailbox && this.target.isOnExpansion(at);
    const neighborId = at && !item && !door && !mailbox && !expansion ? this.neighborUnder(at) : null;
    this.target.setHovered(item?.item.id ?? null);
    this.hoveredItem = item;
    this.tellHovered(at && item ? this.toldOf(item, at) : door ? DOOR_ID : mailbox ? MAILBOX_ID : null);
    this.target.setHoveredNeighbor(neighborId);
    this.target.setDoorHovered(door);
    this.target.setMailboxHovered(mailbox);
    this.target.setExpansionHovered(expansion);
    if (this.mode === "place") this.target.setCursor("grabbing");
    else if (!item) this.target.setCursor(neighborId || door || mailbox || expansion ? "pointer" : "");
    else this.target.setCursor(this.mode === "edit" ? "grab" : "pointer");
  };

  /** People come and go under a mouse that is still. */
  followPeople(): void {
    const at = this.hoverPoint;
    if (this.grabbed || this.sweepingAt || !at || !this.hoveredItem) return;
    this.tellHovered(this.toldOf(this.hoveredItem, at));
  }

  /** Nothing to say of a piece with somebody in front of it, or in it: the words would cover them. What cooks or serves never waits for people to pass. */
  private toldOf({ item }: ItemView, at: Point): string | null {
    if (item.kind === "stove" || item.kind === "counter") return item.id;
    return this.target.isOnPerson(at) || (item.kind === "chair" && this.target.isSeatTaken(item.id)) ? null : item.id;
  }

  /** Every stove between the last point and this one: a fast finger skips many pixels at a time. */
  private sweepTo(world: Point): void {
    const from = this.sweepingAt ?? world;
    this.sweepingAt = world;
    const stoves = this.target.items().filter((view) => this.isSweepable(view));
    const steps = Math.max(1, Math.ceil(Math.hypot(world.x - from.x, world.y - from.y) / SWEEP_STEP));
    const crossed = new Set<string>();
    for (let i = 1; i <= steps; i++) {
      const point = { x: from.x + ((world.x - from.x) * i) / steps, y: from.y + ((world.y - from.y) * i) / steps };
      const stove = itemAt(stoves.filter(({ item }) => !crossed.has(item.id)), point, this.hitOptions);
      if (stove) crossed.add(stove.item.id);
    }
    for (const stoveId of crossed) this.callbacks.onSweep?.(stoveId);
  }

  private isSweepable(view: ItemView | null): boolean {
    return view !== null && this.target.view()?.sweepable?.has(view.item.id) === true;
  }

  /** What is not furniture and comes before everything around it. */
  private hoverOnly(sceneId: string): void {
    this.hoveredItem = null;
    this.target.setHovered(null);
    this.tellHovered(sceneId);
    this.target.setHoveredNeighbor(null);
    this.target.setDoorHovered(false);
    this.target.setMailboxHovered(false);
    this.target.setExpansionHovered(false);
    this.target.setCursor("pointer");
  }

  /** `refresh` runs at every update: only a change is news. */
  private tellHovered(itemId: string | null): void {
    if (itemId === this.hoveredId) return;
    this.hoveredId = itemId;
    this.callbacks.onItemHover?.(itemId);
  }

  private get mode() {
    return this.target.view()?.mode ?? "play";
  }

  private get hoverPoint(): Point | null {
    return this.isLookOnly ? null : this.lastHover;
  }

  private get isLookOnly() {
    return this.target.view()?.lookOnly === true;
  }

  private tapWhilePlacing(world: Point, kind: PointerKind): void {
    const ghost = this.target.view()?.ghost;
    if (!ghost) return;
    if (kind === "touch" && this.target.isOnGhost(world)) {
      this.callbacks.onEdit?.({ type: "ghost-confirm" });
      return;
    }
    if (!this.isWithinReach(world, ghost)) return;
    this.moveGhost(world, ghost);
    if (kind === "mouse") this.callbacks.onEdit?.({ type: "ghost-confirm" });
  }

  private moveGhost(world: Point, piece: Grabbed, offset?: Point): void {
    // While dragging, R may have turned the ghost since it was picked up.
    const current = this.target.view()?.ghost ?? piece;
    const size = this.target.size();
    if (isWallPiece(current.furnitureKey)) {
      const { x, y, rotation } = snapToWall(world, lengthOf(current), size, offset?.x);
      this.callbacks.onEdit?.({ type: "ghost-move", cell: { x, y }, rotation });
      return;
    }
    const cell: Cell = snapToGrid(worldToFloor(world), sidesOf(current), size, offset);
    this.callbacks.onEdit?.({ type: "ghost-move", cell });
  }

  /** Whether the ghost follows the pointer there: around the floor, and over the walls for what hangs on them. */
  private isWithinReach(world: Point, { furnitureKey }: Grabbed): boolean {
    const size = this.target.size();
    return isNearGrid(worldToFloor(world), size) || (isWallPiece(furnitureKey) && isOnWalls(world, size, WALL_HEIGHT));
  }

  private itemUnder(world: Point): ItemView | null {
    return itemAt(this.target.items(), world, this.hitOptions);
  }

  /** Furniture drawn over it comes first; the empty space around furniture does not. */
  private messUnder(world: Point): string | null {
    const messId = this.mode === "play" ? this.target.messAt(world) : null;
    return messId && !itemDrawnAt(this.target.items(), world, this.hitOptions) ? messId : null;
  }

  /** Not behind furniture; and what cooks or serves never waits for the character to step aside. */
  private isMeUnder(world: Point): boolean {
    const view = this.target.view();
    const me = view?.mode === "play" && view.meIsButton ? this.target.meAt(world) : null;
    if (!me) return false;
    const drawn = itemDrawnAt(this.target.items(), world, this.hitOptions);
    return !drawn || (drawn.item.kind !== "stove" && drawn.item.kind !== "counter" && drawn.display.zIndex < me.zIndex);
  }

  private get hitOptions() {
    return { bubbles: this.mode === "play", offers: this.target.view()?.offers };
  }

  /** Furniture in front of the door comes first. */
  private isDoorUnder(world: Point): boolean {
    return this.target.view()?.doorIsButton === true && this.target.isOnDoor(world);
  }

  private isMailboxUnder(world: Point): boolean {
    return this.target.view()?.mailboxIsButton === true && this.target.isOnMailbox(world);
  }

  /** Only while playing: a slip in the editor must not leave the café. */
  private neighborUnder(world: Point): string | null {
    if (this.mode !== "play" || isInsideGrid(worldToTile(world), this.target.size())) return null;
    return this.target.neighborAt(world);
  }

  private selectedUnder(world: Point): ItemView | null {
    const selectedId = this.target.view()?.selectedItemId;
    const selected = this.target.items().find((view) => view.item.id === selectedId);
    return selected && isOnItem(selected, world) ? selected : null;
  }
}

/** How far from its center a piece was grabbed, in tiles: over the floor, or along its wall (`x`). */
function grabOffsetOf(piece: Grabbed, world: Point): Point {
  const center = footprintCenter(piece, sidesOf(piece));
  if (isWallPiece(piece.furnitureKey)) {
    return { x: alongWall(world) - (piece.rotation === 90 ? center.y : center.x), y: 0 };
  }
  const floor = worldToFloor(world);
  return { x: floor.x - center.x, y: floor.y - center.y };
}

/** Tiles of wall a wall piece takes. */
const lengthOf = ({ furnitureKey }: Grabbed) => findFurniture(furnitureKey)?.size.width ?? 1;

function sidesOf({ furnitureKey, rotation }: Grabbed) {
  const furniture = findFurniture(furnitureKey);
  return furniture ? footprint(furniture, rotation) : { width: 1, depth: 1 };
}
