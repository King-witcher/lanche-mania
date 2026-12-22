import type { HallGuest } from "../../state/hall-guests";
import type { Seat } from "./hall-layout";
import { hasFood, type HallMood } from "./hall-mood";
import { MissedQueue } from "./missed-queue";

/** Guests waiting for a seat. Past this the hall cannot keep up: the oldest pay without showing up. */
const MAX_PENDING_GUESTS = 8;
const FIRST_SPAWN_MS = 1_000;
const SPAWN_GAP_MS = 2_500;
const IDLE_CHECK_MS = 500;

/** A served guest and their seat, or someone who found no food (neither). */
export type Arrival = { seat: Seat; guest: HallGuest } | { seat: null; guest: null };

/** The customers the server reported and the scene still has to act out: who comes in next, and when. */
export class Arrivals {
  private pending: HallGuest[] = [];
  /** Guests of the last update: each walks in only the first time it is seen. */
  private known: ReadonlySet<string> = new Set();
  private readonly missed: MissedQueue;
  private untilNextMs = FIRST_SPAWN_MS;

  constructor(
    private readonly onSettled: (guestId: string) => void,
    missedShown: number,
  ) {
    this.missed = new MissedQueue(missedShown);
  }

  queueGuests(guests: readonly HallGuest[]): void {
    const { known } = this;
    this.known = new Set(guests.map((guest) => guest.id));
    this.pending.push(...guests.filter((guest) => !known.has(guest.id)));
    while (this.pending.length > MAX_PENDING_GUESTS) this.onSettled(this.pending.shift()!.id);
  }

  /** Running total since the screen opened. */
  queueMissed(total: number, mood: HallMood | null): void {
    this.missed.update(total, mood !== null && (hasFood(mood) || !mood.isOpen));
  }

  /** The guests still on their way do not come: their money counts right away. */
  settleGuests(): void {
    for (const guest of this.pending.splice(0)) this.onSettled(guest.id);
  }

  /** Whoever should walk in now, if anyone. */
  next(deltaMs: number, findSeat: () => Seat | null): Arrival | null {
    this.untilNextMs -= deltaMs;
    if (this.untilNextMs > 0) return null;
    this.untilNextMs = IDLE_CHECK_MS;

    const seat = this.pending.length > 0 ? findSeat() : null;
    if (seat) {
      this.untilNextMs = SPAWN_GAP_MS * (0.7 + Math.random() * 0.6);
      return { seat, guest: this.pending.shift()! };
    }
    if (!this.missed.take()) return null;
    this.untilNextMs = SPAWN_GAP_MS;
    return { seat: null, guest: null };
  }
}
