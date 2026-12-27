import type { RoomView } from "@/modules/cafe/client";
import { destinationOf, isStillHeard, type MealView, normalizeSpeech, type Stroll, type WordsView } from "@/modules/social/client";
import { failure } from "../../application/pipeline/failure";
import { findWay, isTheirSeat } from "../../application/neighbors/find-way";
import type { PersonView, StrollTarget } from "../../application/contracts/presence";
import type { PresenceLink } from "./presence-client";

/** Also hears what the visitor ordered, which at a player's the server knows. */
export type ResidentPresence = PresenceLink & { serve: (recipeKey: string) => void };

type Me = Pick<PersonView, "id" | "name" | "avatarKey">;

/**
 * Walking and talking at a resident's café (GDD §12), with the same rules as
 * at a player's. Nobody else sees it and nothing depends on where the visitor
 * is, so it stays on this screen: the server has no such café to keep it for.
 */
export function residentPresence(cafe: RoomView, me: Me): ResidentPresence {
  let stroll: Stroll | null = null;
  let words: WordsView | null = null;
  let meal: MealView | null = null;

  const walk = (target: StrollTarget, nowMs: number): Stroll => {
    if (stroll && target.to === "seat" && isTheirSeat(cafe, target, destinationOf(stroll))) return stroll;
    // Leaving the table takes the dish away.
    meal = null;
    return { path: findWay(cafe, stroll, target, [], nowMs), startedAt: nowMs };
  };

  return {
    send: async (news) => {
      const now = new Date();
      const nowMs = now.getTime();
      try {
        if ("say" in news) words = { text: normalizeSpeech(news.say), saidAt: nowMs };
        else if (news.target || !stroll) stroll = walk(news.target ?? { to: "inside" }, nowMs);
      } catch (error) {
        return failure(error, "at a resident's café");
      }
      const heard = words && isStillHeard(new Date(words.saidAt), now) ? words : null;
      const people = stroll ? [{ ...me, isHost: false, ...stroll, meal, words: heard }] : [];
      return { ok: true, presence: { serverNow: nowMs, isHostOut: false, people } };
    },
    serve: (recipeKey) => {
      meal = { recipeKey, orderedAt: Date.now() };
    },
    leave: () => {
      stroll = null;
      meal = null;
      words = null;
    },
  };
}
