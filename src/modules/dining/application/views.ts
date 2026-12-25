import type { StarVisit } from "../domain/star-visit";

/** Serializable read models (timestamps in ms epoch). Client-safe: types only. */
export type WaiterView = { id: string; name: string };

export type DiningView = {
  reputation: number;
  starVisit: StarVisit;
  waiters: WaiterView[];
  customersServedTotal: number;
  lastSimulatedAt: number;
};
