import { PICKUP_LINE, pickupSpot } from "../backdrop/city-plan";
import type { Ride } from "../backdrop/traffic";
import type { Cell, Point } from "../iso";

/** Someone's place in the line. */
export type Ticket = { readonly id: number };

export type Vehicle = "car" | "minibus";

/** A seat in a stopped vehicle: call `done` once inside, so it can go. */
export type Boarding = { done: () => void };

type Pickup = { ride: Ride; freeSeats: number /** People getting in right now. */; boarding: number };

/** The minibus takes the whole line. */
const SEATS: Record<Vehicle, number> = { car: 2, minibus: PICKUP_LINE.places };

/**
 * The line of customers waiting for a ride by the café's door. A car is enough
 * for a couple of people; with more than that, a minibus comes for everyone.
 * They board one at a time, from the front of the line.
 */
export class TaxiStand {
  private line: Ticket[] = [];
  private pickups: Pickup[] = [];
  private nextId = 0;

  constructor(private readonly hail: (vehicle: Vehicle) => Ride | null) {}

  /** Null when the line already takes the whole painted curb. */
  join(): Ticket | null {
    if (this.line.length >= PICKUP_LINE.places) return null;
    const ticket = { id: this.nextId++ };
    this.line.push(ticket);
    this.callRides();
    return ticket;
  }

  /** Gives up the place, and the ride that would not be needed anymore. */
  leave(ticket: Ticket): void {
    this.line = this.line.filter((t) => t !== ticket);
    this.sendOff();
  }

  /** A seat for this person, if they are first in line and a ride is waiting. */
  board(ticket: Ticket): Boarding | null {
    this.callRides();
    const pickup = this.line[0] === ticket ? this.pickups.find((p) => p.ride.arrived && p.freeSeats > 0) : undefined;
    if (!pickup) return null;
    this.line.shift();
    pickup.freeSeats--;
    pickup.boarding++;
    let isInside = false;
    return {
      done: () => {
        if (isInside) return;
        isInside = true;
        pickup.boarding--;
        this.sendOff();
      },
    };
  }

  spotOf(ticket: Ticket, door: Cell): Point {
    return pickupSpot(door.y, Math.max(0, this.line.indexOf(ticket)));
  }

  /** A ride that got tired of waiting is replaced. */
  private callRides(): void {
    this.pickups = this.pickups.filter(({ ride }) => !ride.released);
    let seats = this.pickups.reduce((sum, { freeSeats }) => sum + freeSeats, 0);
    while (seats < this.line.length) {
      const vehicle = this.line.length > SEATS.car ? "minibus" : "car";
      const ride = this.hail(vehicle);
      if (!ride) return;
      this.pickups.push({ ride, freeSeats: SEATS[vehicle], boarding: 0 });
      seats += SEATS[vehicle];
    }
  }

  /** Lets go of whoever is full, or not needed: those already at the door serve the line first. */
  private sendOff(): void {
    let waiting = this.line.length;
    const nearestFirst = [...this.pickups].sort((a, b) => Number(b.ride.arrived) - Number(a.ride.arrived));
    for (const { ride, freeSeats, boarding } of nearestFirst) {
      if (boarding === 0 && (freeSeats === 0 || waiting <= 0)) ride.release();
      waiting -= freeSeats;
    }
    this.pickups = this.pickups.filter(({ ride }) => !ride.released);
  }
}
