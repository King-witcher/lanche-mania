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
 * replays the customers the last sync reported, so what the player sees
 * matches the counters and coins. It never changes game state: settling a
 * guest only lets the HUD count money the server already credited.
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
  ) {
    this.chat = new Chat(speech.say);
    this.customers = new Customers(room, street, door, this.chat, events, () => this.visitors.spots);
    this.visitors = new Visitors(room, street, door, speech);
    this.crew = new WaiterCrew(room, this.chat, () => [...this.visitors.all, ...this.customers.all]);
  }

  setMood(mood: HallMood): void {
    const resized = this.mood !== null && this.mood.layout.size !== mood.layout.size;
    this.mood = mood;
    this.chat.setEventTalk(mood.eventTalk);
    this.customers.setMood(mood, resized);
    this.crew.setMood(mood);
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

  /** The players there now. Call after `setMood`: the way there depends on the furniture. */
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

  /** Whether a customer, a waiter or a player is drawn at a world point. */
  isAnyoneAt(point: Point): boolean {
    return !this.hidden && [...this.customers.all, ...this.crew.all, ...this.visitors.all].some(({ sprite }) => sprite.contains(point));
  }

  /** Whether somebody is sitting on this chair now, not only on the way to it. */
  isSeatTaken(chairId: string): boolean {
    if (this.hidden) return false;
    return (
      this.customers.all.some(({ seat, isAtTable }) => isAtTable && seat?.id === chairId) ||
      this.visitors.all.some(({ seat }) => seat?.id === chairId)
    );
  }

  /** This player ordered and has not finished eating. */
  isDining(personId: string): boolean {
    return this.visitors.all.some(({ person, isDining }) => person.id === personId && isDining);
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
    const customers = this.customers.all.filter((customer) => customer.isAtTable || customer.isAtCurb);
    // Whoever is crossing the hall would finish the conversation far from who they started it with.
    const idleStaff = this.crew.all.filter(({ walker }) => walker.arrived);
    this.chat.tick(deltaMs, { around: [...customers, ...this.crew.all], chatty: [...customers, ...idleStaff] });
    this.speech.showName(this.pointer && this.personAt(this.pointer));
  }

  private personAt(point: Point): ChatPerson | null {
    const hit = [...this.customers.all, ...this.crew.all].filter(({ sprite }) => sprite.contains(point));
    return hit.sort((a, b) => b.sprite.container.zIndex - a.sprite.container.zIndex)[0] ?? null;
  }
}
