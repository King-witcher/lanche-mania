import "server-only";
import { z } from "zod";
import { getCurrentUser, type CurrentUser } from "@/modules/identity";
import { systemNow } from "@/shared/kernel";
import { walkAtNeighbor } from "../../application/neighbors/walk-at-neighbor";
import { leaveNeighbor, runPresence } from "../../application/run-presence";
import { id, invalidInput, tile } from "../action-input";

/**
 * Edge of the presence endpoint (`/play/presence`): session → validation →
 * clock once. An HTTP route and not server actions because it is asked every
 * second, and Next runs server actions one at a time: it would hold the
 * player's own actions.
 */
const target = z.discriminatedUnion("to", [
  z.object({ to: z.literal("door") }),
  z.object({ to: z.literal("inside") }),
  z.object({ to: z.literal("cell"), x: tile, y: tile }),
  z.object({ to: z.literal("item"), itemId: id }),
  z.object({ to: z.literal("seat"), chairId: id.optional() }),
]);
const news = z.union([z.object({ hostId: id, leaving: z.literal(true) }), z.object({ hostId: id, target: target.optional() })]);

/** Who is at the player's own café. */
export async function getPresence(): Promise<Response> {
  return asUser(async ({ id }) => Response.json(await runPresence({ playerId: id, hostId: id, now: systemNow() })));
}

/** A visitor's news: still there, walking somewhere or leaving. Answers with everybody who is there. */
export async function postPresence(request: Request): Promise<Response> {
  const input = news.safeParse(await request.json().catch(() => null));
  return asUser(async (user) => {
    if (!input.success) return Response.json(invalidInput());
    const { data } = input;
    const visit = { playerId: user.id, hostId: data.hostId, now: systemNow() };
    if ("leaving" in data) {
      await leaveNeighbor(visit);
      return new Response(null, { status: 204 });
    }
    return Response.json(await runPresence(visit, (ctx) => walkAtNeighbor(ctx, { hostId: data.hostId, target: data.target })));
  });
}

async function asUser(answer: (user: CurrentUser) => Promise<Response>): Promise<Response> {
  const user = await getCurrentUser();
  return user ? answer(user) : new Response(null, { status: 401 });
}
