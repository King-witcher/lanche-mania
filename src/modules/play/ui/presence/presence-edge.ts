import "server-only";
import { z } from "zod";
import { getCurrentUser, type CurrentUser } from "@/modules/identity";
import { sql } from "@/shared/db";
import { systemNow } from "@/shared/kernel";
import { createPlayContext } from "../../application/context";
import { failure } from "../../application/failure";
import { listPeople } from "../../application/neighbors/list-people";
import { walkAtNeighbor } from "../../application/neighbors/walk-at-neighbor";
import type { PresenceResult } from "../../application/presence";
import { id, invalidInput } from "../action-input";

/**
 * Edge of the presence endpoint (`/play/presence`): session → validation →
 * clock once. An HTTP route and not server actions because it is asked every
 * second, and Next runs server actions one at a time: it would hold the
 * player's own actions. No transaction: at most one row is written.
 */
const tile = z.number().int().min(0).max(100);
const target = z.discriminatedUnion("to", [
  z.object({ to: z.literal("door") }),
  z.object({ to: z.literal("inside") }),
  z.object({ to: z.literal("cell"), x: tile, y: tile }),
  z.object({ to: z.literal("item"), itemId: id }),
]);
const news = z.union([z.object({ hostId: id, leaving: z.literal(true) }), z.object({ hostId: id, target: target.optional() })]);

/** Who is at the player's own café. */
export async function getPresence(): Promise<Response> {
  return asUser(async (user) => {
    const ctx = createPlayContext(sql, user.id, systemNow());
    const [{ opening }, people] = await Promise.all([ctx.dining.getDiningView(user.id), listPeople(ctx, user.id)]);
    return { ok: true, presence: { serverNow: ctx.now.getTime(), isOpen: opening.isOpen, people } };
  });
}

/** A visitor's news: still there, walking somewhere or leaving. Answers with everybody who is there. */
export async function postPresence(request: Request): Promise<Response> {
  const input = news.safeParse(await request.json().catch(() => null));
  return asUser(async (user) => {
    if (!input.success) return invalidInput();
    const ctx = createPlayContext(sql, user.id, systemNow());
    const { hostId } = input.data;
    if ("leaving" in input.data) {
      await ctx.social.endVisit({ visitorId: user.id, hostId });
      return { ok: true, presence: { serverNow: ctx.now.getTime(), isOpen: false, people: [] } };
    }
    const { isOpen } = await walkAtNeighbor(ctx, { hostId, target: input.data.target });
    return { ok: true, presence: { serverNow: ctx.now.getTime(), isOpen, people: await listPeople(ctx, hostId) } };
  });
}

async function asUser(work: (user: CurrentUser) => Promise<PresenceResult>): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });
  try {
    return Response.json(await work(user));
  } catch (error) {
    return Response.json(failure(error, "in the presence endpoint"));
  }
}
