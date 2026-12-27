import { findFurniture } from "@/modules/catalog";
import type { PlayContext } from "../pipeline/context";
import { neighborNames } from "./neighbor-names";

/** Tells whoever gave a present that it was opened, once (in the action's transaction). */
export async function announceOpenedGifts(ctx: PlayContext): Promise<void> {
  const opened = await ctx.social.takeOpenedGifts({ senderId: ctx.playerId, now: ctx.now });
  if (opened.length === 0) return;
  const nameOf = await neighborNames(
    ctx,
    opened.map(({ recipientId }) => recipientId),
  );
  for (const { recipientId, furnitureKey } of opened) {
    ctx.notices.push(`${nameOf(recipientId)} abriu o seu presente: ${findFurniture(furnitureKey)?.name ?? "uma lembrança"}!`);
  }
}
