import "server-only";
import { z } from "zod";
import { findResident } from "@/modules/catalog";
import { getCurrentUser, type CurrentUser } from "@/modules/identity";
import { systemNow } from "@/shared/kernel";
import { hearWords } from "../../application/neighbors/hear-words";
import { speakAtCafe } from "../../application/neighbors/speak-at-cafe";
import { walkAtCafe } from "../../application/neighbors/walk-at-cafe";
import type { PlayContext } from "../../application/pipeline/context";
import { leaveCafe, runPresence } from "../../application/pipeline/run-presence";
import { id, invalidInput, tile } from "../action-input";

/**
 * Edge of the presence endpoint (`/play/presence`): session → validation →
 * clock once. An HTTP route and not server actions because it is asked every
 * second, and Next runs server actions one at a time: it would hold the
 * player's own actions.
 */
/** Of a player, or the key of a resident. */
const hostId = z.union([id, z.string().refine((key) => findResident(key) !== undefined)]);
/** The pieces of a resident have no uuid either. They are looked for in the room, never in the database. */
const pieceId = z.string().toLowerCase().max(80);
const target = z.discriminatedUnion("to", [
  z.object({ to: z.literal("inside") }),
  z.object({ to: z.literal("cell"), x: tile, y: tile }),
  z.object({ to: z.literal("item"), itemId: pieceId }),
  z.object({ to: z.literal("seat"), chairId: pieceId.optional() }),
]);
/** The length of `say` is only a sanity limit: the social module owns the real one. */
const news = z.union([
  z.object({ hostId, leaving: z.literal(true) }),
  z.object({ hostId, say: z.string().max(1_000), lineId: id }),
  z.object({ hostId, target: target.optional(), isAway: z.boolean().optional(), hasJustLeft: z.boolean().optional(), heard: z.array(id).max(200).optional() }),
]);

/** News of a player at a café, their own or a neighbor's: still there, walking somewhere, saying something or leaving. Answers with everybody who is there. */
export async function postPresence(request: Request): Promise<Response> {
  const input = news.safeParse(await request.json().catch(() => null));
  return asUser(async (user) => {
    if (!input.success) return Response.json(invalidInput());
    const { data } = input;
    const visit = { playerId: user.id, hostId: data.hostId, now: systemNow() };
    if ("leaving" in data) {
      await leaveCafe(visit);
      return new Response(null, { status: 204 });
    }
    const { hostId } = data;
    if ("say" in data) {
      return Response.json(await runPresence(visit, (ctx) => speakAtCafe(ctx, { hostId, lineId: data.lineId, text: data.say })));
    }
    const { target, isAway, hasJustLeft, heard = [] } = data;
    const news = async (ctx: PlayContext) => {
      await hearWords(ctx, heard);
      await walkAtCafe(ctx, { hostId, target, isAway, hasJustLeft });
    };
    return Response.json(await runPresence(visit, news));
  });
}

async function asUser(answer: (user: CurrentUser) => Promise<Response>): Promise<Response> {
  const user = await getCurrentUser();
  return user ? answer(user) : new Response(null, { status: 401 });
}
