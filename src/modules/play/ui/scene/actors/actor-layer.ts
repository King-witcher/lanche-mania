import type { Container } from "pixi.js";
import type { HallGuest } from "../../state/hall-guests";
import type { Street } from "../backdrop/backdrop";
import { Chat, type ChatPerson } from "../chat/chat";
import type { SpeechLayer } from "../chat/speech-layer";
import type { Door } from "../door/door";
import type { Cell, Point } from "../iso";
import type { ScenePerson } from "../types";
import { Customers } from "./customers";
import type { HallEvents, HallMood } from "./hall-mood";
import type { Visitor } from "./visitor";
import { Visitors } from "./visitors";
import { WaiterCrew } from "./waiter-crew";

/**
 * The people in the scene. The players are real (`Visitors`); customers
 * and waiters are COSMETIC. The server simulates the real flow; this
 * replays the customers the last sync reported (served and missed), so what
 * the player sees matches the counters and coins. It never changes game state:
 * settling a guest only lets the HUD count money the server already credited.
 */
export class ActorLayer {
  private mood: HallMood | null = null;
  private hidden = false;
  private pointer: Point | null = null;
  private readonly chat: Chat;
  private readonly customers: Customers;
  private readonly crew: WaiterCrew;
  private readonly visitors: Visitors;

  constructor(
    room: Container,
    street: Street,
    private readonly door: Door,
    private readonly speech: SpeechLayer,
    events: HallEvents,
    missedShown: number,
  ) {
    this.chat = new Chat(speech.say);
    this.customers = new Customers(room, street, door, this.chat, events, missedShown, () => this.visitors.spots);
    this.visitors = new Visitors(room, street, door, speech);
    this.crew = new WaiterCrew(room, street, door, this.chat, this.customers, () => [...this.visitors.all, ...this.customers.all]);
  }

  setMood(mood: HallMood): void {
    const resized = this.mood !== null && this.mood.layout.size !== mood.layout.size;
    this.mood = mood;
    this.customers.setMood(mood, resized);
    this.crew.setMood(mood, resized);
    this.visitors.setMood(mood);
  }

  /** Editing the layout: people step out of the way and the hall pauses, so nobody keeps the player's money waiting. */
  setHidden(hidden: boolean): void {
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    this.customers.setHidden(hidden);
    this.crew.setHidden(hidden);
    this.visitors.setHidden(hidden);
    if (!hidden) return;
    this.chat.stop();
    this.speech.showName(null);
  }

  /** Where the mouse is, in the world: whoever is under it shows their name. */
  setPointer(point: Point | null): void {
    this.pointer = point;
  }

  queueGuests(guests: readonly HallGuest[]): void {
    this.customers.queueGuests(guests);
  }

  /** Running total since the screen opened. Call after `setMood`: it knows whether there is food by now. */
  queueMissed(total: number): void {
    this.customers.queueMissed(total);
  }

  /** The players there now. Call after `setMood` too. */
  setPeople(people: readonly ScenePerson[]): void {
    this.visitors.setPeople(people);
    this.customers.leaveLostSeats();
  }

  /** The chair on this tile or, when somebody has it, the closest free one. */
  freeSeatNear(cell: Cell): string | null {
    return this.customers.freeSeatNear(cell)?.id ?? null;
  }

  /** The character of whoever is playing on this screen, while it is in sight. */
  get me(): Visitor | null {
    return this.hidden ? null : this.visitors.me;
  }

  /** This player ordered and has not finished eating. */
  isDining(personId: string): boolean {
    return this.visitors.all.some(({ person, isDining }) => person.id === personId && isDining);
  }

  /** The lights stay on until the last person is out of the closed café. */
  get needsLight(): boolean {
    if (!this.mood || this.mood.isOpen) return true;
    if (this.visitors.isAnyVisitorInside) return true;
    return this.customers.all.some((customer) => !customer.isOutside) || this.crew.all.some(({ shift }) => shift.isInside);
  }

  tick(deltaMs: number): void {
    if (!this.mood || this.hidden) return;
    this.door.step(deltaMs);
    this.customers.tick(this.mood, deltaMs);
    this.crew.tick(this.mood, deltaMs);
    this.visitors.tick(this.mood, deltaMs);
    this.talk(deltaMs);
  }

  destroy(): void {
    this.chat.stop();
    this.customers.destroy();
    this.crew.destroy();
    this.visitors.destroy();
  }

  private talk(deltaMs: number): void {
    const settled = this.customers.all.filter((customer) => customer.isSettledIn || customer.isAtCurb);
    const chatty = settled.filter(({ state }) => state !== "sad");
    const staff = this.crew.all.filter(({ shift }) => shift.isWorking);
    // Whoever is crossing the hall would finish the conversation far from who they started it with.
    const idleStaff = staff.filter(({ walker }) => walker.arrived);
    this.chat.tick(deltaMs, { around: [...settled, ...staff], chatty: [...chatty, ...idleStaff] });
    this.speech.showName(this.pointer && this.personAt(this.pointer));
  }

  private personAt(point: Point): ChatPerson | null {
    const hit = [...this.customers.all, ...this.crew.all].filter(({ sprite }) => sprite.contains(point));
    return hit.sort((a, b) => b.sprite.container.zIndex - a.sprite.container.zIndex)[0] ?? null;
  }
}
