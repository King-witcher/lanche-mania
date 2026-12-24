import type { CafeView } from "@/modules/cafe";
import { decorScore } from "@/modules/cafe/client";
import type { PlayContext } from "./context";
import { playerLevel } from "./player-level";

/** The café with its looks, which follow the owner's level (GDD §8). Who only needs the pieces asks for `getRoomView`. */
export async function cafeViewOf(ctx: PlayContext): Promise<CafeView> {
  const [room, level] = await Promise.all([ctx.cafe.getRoomView(ctx.playerId), playerLevel(ctx)]);
  return { ...room, decorScore: decorScore(room, ctx.now.getTime(), level) };
}
