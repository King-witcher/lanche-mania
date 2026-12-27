import type { CafeView } from "@/modules/cafe";
import { roomDecor } from "@/modules/cafe/client";
import type { PlayContext } from "../pipeline/context";

/** The café with its looks at this moment (GDD §6). Who only needs the pieces asks for `getRoomView`. */
export async function cafeViewOf(ctx: PlayContext): Promise<CafeView> {
  const room = await ctx.cafe.getRoomView(ctx.playerId);
  return { ...room, decor: roomDecor(room, ctx.now.getTime()) };
}
