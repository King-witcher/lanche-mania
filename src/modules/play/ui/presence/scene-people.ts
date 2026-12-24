import { arrivesAt } from "@/modules/social/client";
import type { PresenceView } from "../../application/presence";
import type { ScenePerson } from "../scene/types";

/** A walk this recent is acted out from its start; an older one is over, or nearly. */
const FRESH_MS = 4_000;

/** The people of a café, with the server's times turned into the page's own clock (`performance.now()`). */
export function scenePeople({ people, serverNow }: PresenceView, playerId: string, pageNow: number): ScenePerson[] {
  return people.map((person) => ({
    id: person.id,
    name: person.name,
    avatarKey: person.avatarKey,
    isMe: person.id === playerId,
    isHost: person.isHost,
    path: person.path,
    arrivesAt: pageNow + arrivesAt(person) - serverNow,
    isFresh: serverNow - person.startedAt < FRESH_MS,
    meal: person.meal,
    words: person.words,
  }));
}

export const isAtDoor = ({ path }: Pick<ScenePerson, "path">): boolean => path[path.length - 1].x < 0;
