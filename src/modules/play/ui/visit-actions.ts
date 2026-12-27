"use server";
/**
 * Server actions of the visit screen (a neighbor's café, GDD §12): session →
 * validation → clock once → neighbor pipeline. CONTRACT: these exported
 * signatures are used by the visit UI.
 */
import { z } from "zod";
import { requireUser } from "@/modules/identity";
import { systemNow } from "@/shared/kernel";
import type { PlayWork } from "../application/pipeline/context";
import { actDuringVisit } from "../application/neighbors/act-during-visit";
import { readVisit, runNeighborAction, type NeighborWork } from "../application/neighbors/run-neighbor-action";
import { orderAtResident as orderAtResidentUseCase } from "../application/residents/order-at-resident";
import { cleanNeighborMess as cleanNeighborMessUseCase } from "../application/use-cases/neighbors/clean-neighbor-mess";
import { helpNeighbor as helpNeighborUseCase } from "../application/use-cases/neighbors/help-neighbor";
import { orderAtNeighbor as orderAtNeighborUseCase } from "../application/use-cases/neighbors/order-at-neighbor";
import { rateNeighbor as rateNeighborUseCase } from "../application/use-cases/neighbors/rate-neighbor";
import { sendGift } from "../application/use-cases/mail/send-gift";
import { sendLetter } from "../application/use-cases/mail/send-letter";
import { setFavoriteNeighbor } from "../application/use-cases/neighbors/set-favorite-neighbor";
import type { VisitActionResult } from "../application/contracts/visit-snapshot";
import { gift, type GiftInput, id, invalidInput, letter, type LetterInput } from "./action-input";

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

/** The same edge for what the player does during a visit without touching the host's café. */
async function performApart<T extends { hostUsername: string }>(
  schema: z.ZodType<T>,
  input: unknown,
  toWork: (args: T) => PlayWork,
): Promise<VisitActionResult> {
  const user = await requireUser();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return invalidInput();
  return actDuringVisit(user, parsed.data.hostUsername, systemNow(), toWork(parsed.data));
}

/** Fresh view of the neighbor's café, only by reading: nothing is saved or locked. */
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

/** Orders one serving at a resident's café, whose pieces have no uuid. */
export async function orderAtResident(residentKey: string, counterId: string): Promise<VisitActionResult> {
  const user = await requireUser();
  const parsed = z.object({ residentKey: username, counterId: z.string().max(64) }).safeParse({ residentKey, counterId });
  return parsed.success ? orderAtResidentUseCase(user, parsed.data, systemNow()) : invalidInput();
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
  return performApart(z.object({ hostUsername: username, neighborId: id, favorite: z.boolean() }), { hostUsername, neighborId, favorite }, (args) => (ctx) =>
    setFavoriteNeighbor(ctx, args),
  );
}

/** Mails a letter to a neighbor (any of them, not only the host) without leaving the visit. */
export async function sendLetterFromVisit(hostUsername: string, input: LetterInput): Promise<VisitActionResult> {
  return performApart(letter.extend({ hostUsername: username }), { ...input, hostUsername }, (args) => (ctx) =>
    sendLetter(ctx, args),
  );
}

/** Leaves a present in a neighbor's mailbox (any of them, not only the host) without leaving the visit. */
export async function sendGiftFromVisit(hostUsername: string, input: GiftInput): Promise<VisitActionResult> {
  return performApart(gift.extend({ hostUsername: username }), { ...input, hostUsername }, (args) => (ctx) => sendGift(ctx, args));
}
