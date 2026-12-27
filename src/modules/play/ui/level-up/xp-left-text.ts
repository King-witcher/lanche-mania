import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";

/** "Faltam 340 XP": what separates the player from the next level. */
export function xpLeftText({ xp, xpForNextLevel }: Pick<GameSnapshot["progress"], "xp" | "xpForNextLevel">): string {
  const left = xpForNextLevel - xp;
  return `${left === 1 ? "Falta" : "Faltam"} ${formatCoins(left)} XP`;
}
