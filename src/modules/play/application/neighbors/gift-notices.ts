import { findFurniture } from "@/modules/catalog";
import type { PlayContext } from "../context";

/** Tells whoever gave a present that it was opened, once (in the action's transaction). */
export async function announceOpenedGifts(ctx: PlayContext): Promise<void> {
  const opened = await ctx.social.takeOpenedGifts({ senderId: ctx.playerId, now: ctx.now });
  if (opened.length === 0) return;
  const names = new Map((await ctx.identity.listUsers()).map((user) => [user.id, user.displayName]));
  for (const { recipientId, furnitureKey } of opened) {
    const name = names.get(recipientId) ?? "Um vizinho";
    ctx.notices.push(`${name} abriu o seu presente: ${findFurniture(furnitureKey)?.name ?? "uma lembrança"}!`);
  }
}
