import { CURBSIDE_X } from "../backdrop/city-plan";
import type { Ride } from "../backdrop/traffic";
import type { Cell, Point } from "../iso";

/** Someone's place in the line. */
export type Ticket = { readonly id: number };

const SPACING = 0.95;
const ROW_LENGTH = 6;

/**
 * The line of customers waiting for a car by the café's door. One car is
 * called per person, but whoever is first takes the first car to arrive.
 */
export class TaxiStand {
  private line: Ticket[] = [];
  private rides: Ride[] = [];
  private nextId = 0;

  constructor(private readonly hail: () => Ride | null) {}

  join(): Ticket {
    const ticket = { id: this.nextId++ };
    this.line.push(ticket);
    this.callCars();
    return ticket;
  }

  /** Gives up the place, and the car that would not be needed anymore. */
  leave(ticket: Ticket): void {
    this.line = this.line.filter((t) => t !== ticket);
    while (this.rides.length > this.line.length) this.rides.pop()?.release();
  }

  /** The car this person may get into now, if they are first and one is waiting. */
  board(ticket: Ticket): Ride | null {
    this.callCars();
    const ride = this.line[0] === ticket ? this.rides.find((r) => r.arrived) : undefined;
    if (!ride) return null;
    this.line.shift();
    this.rides = this.rides.filter((r) => r !== ride);
    return ride;
  }

  /** Where the person stands: along the curb, then in a second row. */
  spotOf(ticket: Ticket, door: Cell): Point {
    const place = Math.max(0, this.line.indexOf(ticket));
    const row = Math.floor(place / ROW_LENGTH);
    return { x: CURBSIDE_X + row * SPACING, y: door.y + 1.2 + (place % ROW_LENGTH) * SPACING };
  }

  /** A car that got tired of waiting is replaced. */
  private callCars(): void {
    this.rides = this.rides.filter((ride) => !ride.released);
    while (this.rides.length < this.line.length) {
      const ride = this.hail();
      if (!ride) return;
      this.rides.push(ride);
    }
  }
}
