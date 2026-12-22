import type { Door } from "../door/door";
import { handleSpot } from "../door/door-shape";
import type { Cell } from "../iso";
import type { ActorSprite } from "./actor-sprite";
import { awayPath, DOORSTEP_X, FADE_MS, placeAroundTheCorner } from "./trip";
import type { Walker } from "./walker";

/** Those coming back start one after the other, not all in the same spot. */
const TURN_MS = 700;

type Stage = "working" | "leaving" | "exiting" | "goingHome" | "home" | "coming" | "knocking" | "entering";

export type ShiftRoom = {
  door: Cell;
  /** Just inside, past the reach of the open leaf. */
  inside: Cell;
  /** Around the furniture, from where they are to a tile of the room. */
  pathTo: (cell: Cell) => Cell[];
};

/**
 * A waiter's way home when the café closes, and back when it opens: on foot,
 * through the door like everybody else. It can turn around at any point.
 */
export class Shift {
  private stage: Stage;
  private waitedMs = 0;
  private alpha = 1;

  constructor(
    private readonly sprite: Pick<ActorSprite, "alpha">,
    private readonly walker: Walker,
    private readonly door: Door,
    /** Their place in line when everyone comes back. */
    private readonly turn: number,
    startsWorking: boolean,
  ) {
    this.stage = startsWorking ? "working" : "home";
    if (!startsWorking) this.fade(0);
  }

  get isWorking(): boolean {
    return this.stage === "working";
  }

  /** Still on the café's side of the door. */
  get isInside(): boolean {
    return this.stage !== "home" && this.walker.pos.x >= 0;
  }

  /** The room grew and the door moved with the wall: those inside find the new way, those on the old street are home. */
  doorMoved(): void {
    this.door.done(this);
    if (!this.isInside) {
      this.goTo("home");
      this.fade(0);
    } else if (!this.isWorking) this.goTo("working", []);
  }

  /** `needed`: the café wants them there. Call after the walker's own step. */
  step(deltaMs: number, needed: boolean, room: ShiftRoom): void {
    const { walker, door } = this;
    this.waitedMs += deltaMs;
    switch (this.stage) {
      case "working":
        if (!needed) this.goTo("leaving", [...room.pathTo(room.inside), handleSpot(room.door)]);
        return;
      case "leaving":
        if (needed) {
          door.done(this);
          return this.goTo("working", []);
        }
        if (!walker.arrived) return;
        walker.heading = { x: -1, y: 0 };
        if (door.pass(this)) this.goTo("exiting", [{ x: DOORSTEP_X, y: room.door.y }]);
        return;
      case "exiting":
        if (!walker.arrived) return;
        door.done(this);
        return this.goTo("goingHome", awayPath(room.door));
      case "goingHome":
        if (needed) return this.goTo("coming", [awayPath(room.door)[0], { x: DOORSTEP_X, y: room.door.y }]);
        if (!walker.arrived) return;
        this.fade(this.alpha - deltaMs / FADE_MS);
        if (this.alpha === 0) this.goTo("home");
        return;
      case "home":
        if (!needed) this.waitedMs = 0;
        if (this.waitedMs <= this.turn * TURN_MS) return;
        placeAroundTheCorner(walker, room.door);
        return this.goTo("coming", [awayPath(room.door)[0], { x: DOORSTEP_X, y: room.door.y }]);
      case "coming":
        this.fade(this.alpha + deltaMs / FADE_MS);
        // Not at the door yet: straight back around the corner.
        if (!needed) return this.goTo("goingHome", awayPath(room.door).slice(-1));
        if (walker.arrived) this.goTo("knocking");
        return;
      case "knocking":
        if (!needed) {
          door.done(this);
          return this.goTo("goingHome", awayPath(room.door));
        }
        if (door.pass(this)) this.goTo("entering", [room.inside]);
        return;
      case "entering":
        if (!walker.arrived) return;
        door.done(this);
        this.goTo("working");
        return;
    }
  }

  /** Removed from the scene halfway. */
  cancel(): void {
    this.door.done(this);
  }

  private goTo(stage: Stage, path?: Cell[]): void {
    this.stage = stage;
    this.waitedMs = 0;
    if (path) this.walker.walk(path);
  }

  private fade(alpha: number): void {
    this.alpha = Math.min(1, Math.max(0, alpha));
    this.sprite.alpha = this.alpha;
  }
}
