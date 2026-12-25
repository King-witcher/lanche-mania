import type { CharacterKey } from "@/modules/catalog";
import type { HallGuest } from "../../state/hall-guests";

/** Guests waiting for a seat. Past this the hall cannot keep up: the oldest pay without showing up. */
const MAX_PENDING_GUESTS = 8;
const FIRST_SPAWN_MS = 1_000;
const SPAWN_GAP_MS = 2_500;
const IDLE_CHECK_MS = 500;

/** The customers the server reported and the scene still has to act out: who comes in next, and when. */
export class Arrivals {
  private pending: HallGuest[] = [];
  /** Guests of the last update: each walks in only the first time it is seen. */
  private known: ReadonlySet<string> = new Set();
  private untilNextMs = FIRST_SPAWN_MS;

  constructor(private readonly onSettled: (guestId: string) => void) {}

  queueGuests(guests: readonly HallGuest[]): void {
    const { known } = this;
    this.known = new Set(guests.map((guest) => guest.id));
    this.pending.push(...guests.filter((guest) => !known.has(guest.id)));
    while (this.pending.length > MAX_PENDING_GUESTS) this.onSettled(this.bringAlong()!.id);
  }

  /** The guests still on their way do not come: their money counts right away. */
  settleGuests(): void {
    for (const guest of this.pending.splice(0)) this.onSettled(guest.id);
  }

  /** Who is certain to come soon, so nobody else should be them. */
  get expected(): CharacterKey[] {
    return this.pending.flatMap(({ characterKey }) => characterKey ?? []);
  }

  /** The next guest waiting to come who may be anybody, if any. */
  get upcoming(): HallGuest | null {
    return this.pending.find(({ characterKey }) => !characterKey) ?? null;
  }

  /** The upcoming guest comes right now, along with who just did. */
  bringAlong(): HallGuest | null {
    const guest = this.upcoming;
    this.pending = this.pending.filter((other) => other !== guest);
    return guest;
  }

  /** Who should walk in now, if anyone. A guest who has to be a certain person waits while that person `isHere`. */
  next(deltaMs: number, hasSeat: () => boolean, isHere: (key: CharacterKey) => boolean): HallGuest | null {
    this.untilNextMs -= deltaMs;
    if (this.untilNextMs > 0) return null;
    this.untilNextMs = IDLE_CHECK_MS;

    const guest = this.pending.find(({ characterKey }) => !characterKey || !isHere(characterKey));
    if (!guest || !hasSeat()) return null;
    this.untilNextMs = SPAWN_GAP_MS * (0.7 + Math.random() * 0.6);
    this.pending = this.pending.filter((other) => other !== guest);
    return guest;
  }
}
