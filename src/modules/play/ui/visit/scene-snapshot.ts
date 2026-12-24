import type { VisitSnapshot } from "../../application/visit-snapshot";
import { cityDuringVisit } from "../state/city-neighbors";
import { MAX_GUESTS_PER_SYNC, MAX_HOLD_MS, type HallGuest } from "../state/hall-guests";
import type { SceneSnapshot } from "../scene/types";

/** Who is there comes apart, every second (`useStroll`). */
export type VisitScene = Omit<SceneSnapshot, "people">;
type Shown = { snapshot: VisitSnapshot; scene: VisitScene };

/**
 * Scene input for a neighbor's café. A plain read never saves the host's
 * sync, so server `lastSync`s overlap: after the first load the
 * scene gets only the growth of the host's customer totals, so customers
 * walk in once instead of on every sync.
 */
export function visitSceneSnapshot(next: VisitSnapshot, previous: Shown | null): VisitScene {
  const { cafe, kitchen, dining, messes, lastSync, serverNow } = next;
  const before = previous?.snapshot.dining;
  const served = before ? dining.customersServedTotal - before.customersServedTotal : lastSync.customersServed;
  const missed = before ? dining.customersMissedTotal - before.customersMissedTotal : lastSync.customersMissed + lastSync.customersForgiven;
  const recent = previous?.scene.guests.filter((guest) => serverNow - guest.sinceMs < MAX_HOLD_MS) ?? [];
  return {
    cafe,
    kitchen,
    dining,
    messes,
    city: cityDuringVisit(next),
    missed: (previous?.scene.missed ?? 0) + Math.max(0, missed),
    guests: [...recent, ...hostGuests(served, serverNow)],
  };
}

/** They pay the host, so nothing rises from their heads: the visitor would think it is theirs. */
function hostGuests(served: number, nowMs: number): HallGuest[] {
  const count = Math.min(MAX_GUESTS_PER_SYNC, Math.max(0, served));
  return Array.from({ length: count }, (_, i) => ({ id: `${nowMs}-${i}`, recipeKey: null, pays: null, sinceMs: nowMs }));
}
