import type { Container } from "pixi.js";
import type { Character } from "@/modules/catalog";
import type { HallGuest } from "../../state/hall-guests";
import type { TalkSpot } from "../chat/earshot";
import type { ActorSprite } from "./actor-sprite";
import type { Bike } from "./bike";
import { type Diner, drawSeated, putPlate } from "./diner";
import type { Seat } from "./hall-layout";
import type { Trip } from "./trip";
import type { Walker } from "./walker";

/**
 * `arriving` and `departing` happen on the street, between a car and the door;
 * `knocking` and `exiting` at the door, waiting for it to open or going out through it.
 */
export type CustomerState =
  | "arriving" | "knocking" | "entering" | "waiting" | "eating" | "happy" | "sad" | "leaving" | "exiting" | "departing" | "gone";

const AT_TABLE: ReadonlySet<CustomerState> = new Set(["waiting", "eating", "happy"]);
/** At a table, on the way to one or looking around for food. */
const VISITING: ReadonlySet<CustomerState> = new Set(["entering", "waiting", "eating", "happy", "sad"]);

type CustomerParts = {
  character: Character;
  sprite: ActorSprite;
  walker: Walker;
  /** Without one, they only look in and leave sad. */
  seat: Seat | null;
  dishKey: string | null;
  guest: HallGuest | null;
  bike: Bike | null;
  trip: Trip;
};

/** One person who came to eat: their body, their plate and how far along the visit is. `Customers` decides what they do. */
export class Customer implements Diner {
  readonly character: Character;
  readonly sprite: ActorSprite;
  readonly walker: Walker;
  readonly dishKey: string | null;
  readonly bike: Bike | null;
  /** Left in love with the room; decided when they finish eating. */
  isCharmed = false;
  seat: Seat | null;
  /** Their unsettled bill; null once settled, or when they never got food. */
  guest: HallGuest | null;
  trip: Trip | null;
  state: CustomerState = "arriving";
  /** How long they have been in this state. */
  timerMs = 0;
  /** How long they stayed after eating, for a friend. */
  lingeredMs = 0;
  private plate: Container | null = null;

  constructor({ character, sprite, walker, seat, dishKey, guest, bike, trip }: CustomerParts) {
    this.character = character;
    this.sprite = sprite;
    this.walker = walker;
    this.seat = seat;
    this.dishKey = dishKey;
    this.guest = guest;
    this.bike = bike;
    this.trip = trip;
  }

  setState(state: CustomerState): void {
    this.state = state;
    this.timerMs = 0;
  }

  /** On the street side of the wall with the door. */
  get isOutside(): boolean {
    return this.walker.pos.x < 0;
  }

  /** The café cannot go dark on them. */
  get isVisiting(): boolean {
    return VISITING.has(this.state);
  }

  /** Where they stay for a while: at their table, or looking around for food. */
  get isSettledIn(): boolean {
    return (AT_TABLE.has(this.state) || this.state === "sad") && this.walker.arrived;
  }

  /** Outside, in the line for a ride. */
  get isAtCurb(): boolean {
    return this.state === "departing" && (this.trip?.isInLine ?? false);
  }

  get spot(): TalkSpot {
    return { pos: this.walker.pos, tableId: this.seat?.tableId ?? null };
  }

  /** True in the single tick in which their state gets this old. */
  hasJustPassed(ageMs: number, deltaMs: number): boolean {
    return this.timerMs >= ageMs && this.timerMs - deltaMs < ageMs;
  }

  /** Walks and redraws. Outside is drawn behind the wall: they only show through the open door. */
  step(deltaMs: number, room: Container, street: Container): void {
    const { sprite, walker, seat } = this;
    walker.step(deltaMs);
    const layer = this.isOutside ? street : room;
    if (sprite.container.parent !== layer) layer.addChild(sprite.container);
    if (seat && walker.arrived && AT_TABLE.has(this.state)) {
      drawSeated(sprite, walker.pos, seat, deltaMs);
    } else {
      sprite.place(walker.pos, { outdoors: this.isOutside });
      sprite.animate(walker.heading, walker.arrived ? "idle" : "walk", deltaMs);
    }
    this.timerMs += deltaMs;
  }

  get isWaiting(): boolean {
    return this.state === "waiting";
  }

  serve(room: Container): void {
    this.setState("eating");
    this.sprite.setBubble(null);
    if (this.seat) this.plate = putPlate(room, this.seat, this.dishKey);
  }

  clearPlate(): void {
    this.plate?.destroy();
    this.plate = null;
  }

  set visible(value: boolean) {
    this.sprite.container.visible = value;
    if (this.plate) this.plate.visible = value;
  }

  destroy(): void {
    this.trip?.cancel();
    this.bike?.destroy();
    this.clearPlate();
    this.sprite.destroy();
  }
}
