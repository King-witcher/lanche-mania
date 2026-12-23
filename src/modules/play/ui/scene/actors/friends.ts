import { DIALOGUES, type CharacterKey } from "@/modules/catalog";

const pairKey = (a: CharacterKey, b: CharacterKey) => [a, b].sort().join("+");

/** Two people with a story of their own that is not a feud, nor gossip about somebody else. */
const FRIENDS: ReadonlySet<string> = new Set(
  DIALOGUES.filter(({ tone, about, between }) => tone !== "feud" && !about && !between.some((who) => who === "customer" || who === "waiter")).map(({ between: [a, b] }) =>
    pairKey(a, b),
  ),
);

export const areFriends = (a: CharacterKey, b: CharacterKey): boolean => FRIENDS.has(pairKey(a, b));
