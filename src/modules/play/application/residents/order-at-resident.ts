import { findResident, type Resident } from "@/modules/catalog";
import type { CurrentUser } from "@/modules/identity";
import type { KitchenErrorCode } from "@/modules/kitchen/client";
import { SocialError } from "@/modules/social";
import { withTransaction } from "@/shared/db";
import { ensure } from "@/shared/kernel";
import { createPlayContext, type PlayContext } from "../context";
import { ensurePlayerInitialized } from "../ensure-player-initialized";
import { failure } from "../failure";
import { eatOut } from "../neighbors/eat-out";
import { AT_NEIGHBOR, readVisit } from "../neighbors/run-neighbor-action";
import type { VisitActionResult } from "../visit-snapshot";
import { buildResidentVisit } from "./build-resident-visit";
import { residentKitchen } from "./resident-day";
import { residentRoom } from "./resident-views";

export type OrderAtResidentArgs = { residentKey: string; counterId: string };

const counterNotFound: KitchenErrorCode = "kitchen.counter_not_found";

/**
 * One serving at a resident's café (GDD §12), out of the same appetite as
 * everywhere else. Only the visitor is saved, and what they pay goes to no
 * one. Whether they are sitting is up to their screen, the only one that
 * knows where they are: nothing is gained by ordering while standing.
 */
export async function orderAtResident(
  user: CurrentUser,
  { residentKey, counterId }: OrderAtResidentArgs,
  now: Date,
): Promise<VisitActionResult> {
  try {
    const snapshot = await withTransaction(async (tx) => {
      const visitor = createPlayContext(tx, user.id, now);
      const resident = findResident(residentKey);
      ensure(resident, SocialError.neighborNotFound);
      await ensurePlayerInitialized(visitor);
      await visitor.cafe.lockCafe(user.id);
      await eatThere(visitor, resident, counterId);
      return buildResidentVisit(visitor, user, resident);
    });
    return { ok: true, snapshot };
  } catch (error) {
    const fresh = await readVisit(user, residentKey, now);
    return { ...failure(error, AT_NEIGHBOR), snapshot: fresh.snapshot };
  }
}

async function eatThere(visitor: PlayContext, resident: Resident, counterId: string): Promise<void> {
  const { counters } = residentKitchen(resident, residentRoom(resident).items, visitor.now.getTime());
  const counter = counters.find(({ id }) => id === counterId);
  ensure(counter?.recipeKey, counterNotFound);
  await eatOut(visitor, {
    hostId: null,
    hostName: resident.ownerName,
    hostLevel: resident.level,
    recipeKey: counter.recipeKey,
    servings: 1,
    pricePerServing: counter.pricePerServing,
    servingsOnCounter: counter.servings,
  });
}
