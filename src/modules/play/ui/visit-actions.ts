"use server";
/**
 * Server actions of the visit screen (a neighbor's café, GDD §12): session →
 * validation → clock once → neighbor pipeline. CONTRACT: these exported
 * signatures are used by the visit UI.
 */
import { z } from "zod";
import { requireUser } from "@/modules/identity";
import { systemNow } from "@/shared/kernel";
import { favoriteDuringVisit } from "../application/neighbors/favorite-during-visit";
import { readVisit, runNeighborAction, type NeighborWork } from "../application/neighbors/run-neighbor-action";
import { cleanNeighborMess as cleanNeighborMessUseCase } from "../application/use-cases/clean-neighbor-mess";
import { helpNeighbor as helpNeighborUseCase } from "../application/use-cases/help-neighbor";
import { orderAtNeighbor as orderAtNeighborUseCase } from "../application/use-cases/order-at-neighbor";
import { rateNeighbor as rateNeighborUseCase } from "../application/use-cases/rate-neighbor";
import type { VisitActionResult } from "../application/visit-snapshot";
import { id, invalidInput } from "./action-input";

const username = z.string().min(1).max(32);

async function perform<T extends { hostUsername: string }>(
  schema: z.ZodType<T>,
  input: unknown,
  toWork?: (args: T) => NeighborWork,
): Promise<VisitActionResult> {
  const user = await requireUser(); // redirects to /login without a session
  const parsed = schema.safeParse(input);
  if (!parsed.success) return invalidInput();
  const now = systemNow();
  const { hostUsername } = parsed.data;
  if (!toWork) return readVisit(user, hostUsername, now);
  return runNeighborAction(user, hostUsername, now, toWork(parsed.data));
}

/** Fresh view of the neighbor's café. Saves nothing (the host's sync is rolled back). */
export async function syncVisit(hostUsername: string): Promise<VisitActionResult> {
  return perform(z.object({ hostUsername: username }), { hostUsername });
}

/** Orders `servings` from one of the neighbor's counters, sitting at a table: visitor pays, both get XP. */
export async function orderAtNeighbor(
  hostUsername: string,
  counterId: string,
  servings: number,
): Promise<VisitActionResult> {
  return perform(
    z.object({ hostUsername: username, counterId: id, servings: z.number().int().min(1).max(1_000) }),
    { hostUsername, counterId, servings },
    (args) => (ctx) => orderAtNeighborUseCase(ctx, args),
  );
}

/** Cleans a spoiled stove for the neighbor. */
export async function helpNeighbor(hostUsername: string, stoveId: string): Promise<VisitActionResult> {
  return perform(z.object({ hostUsername: username, stoveId: id }), { hostUsername, stoveId }, (args) => (ctx) =>
    helpNeighborUseCase(ctx, args),
  );
}

/** Cleans a mess on the neighbor's floor or on one of their tables. */
export async function cleanNeighborMess(hostUsername: string, slot: number): Promise<VisitActionResult> {
  return perform(z.object({ hostUsername: username, slot: z.number().int().min(0) }), { hostUsername, slot }, (args) => (ctx) =>
    cleanNeighborMessUseCase(ctx, args),
  );
}

/** Gives the neighbor's café five stars, which lift its reputation. */
export async function rateNeighbor(hostUsername: string): Promise<VisitActionResult> {
  return perform(z.object({ hostUsername: username }), { hostUsername }, () => rateNeighborUseCase);
}

/** Stars a neighbor (any of them, not only the host) without leaving the visit. */
export async function favoriteFromVisit(
  hostUsername: string,
  neighborId: string,
  favorite: boolean,
): Promise<VisitActionResult> {
  const user = await requireUser();
  const parsed = z
    .object({ hostUsername: username, neighborId: id, favorite: z.boolean() })
    .safeParse({ hostUsername, neighborId, favorite });
  if (!parsed.success) return invalidInput();
  const { hostUsername: host, ...args } = parsed.data;
  return favoriteDuringVisit(user, host, systemNow(), args);
}
