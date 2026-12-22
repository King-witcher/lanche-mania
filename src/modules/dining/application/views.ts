import type { Opening } from "../domain/opening";

/** Serializable read models (timestamps in ms epoch). Client-safe: types only. */
export type WaiterView = { id: string; name: string };

export type DiningView = {
  opening: Opening;
  reputation: number;
  waiters: WaiterView[];
  customersServedTotal: number;
  customersMissedTotal: number;
  lastSimulatedAt: number;
};
