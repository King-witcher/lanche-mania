import { NEIGHBOR_TALK_LEVEL } from "@/modules/catalog";
import { ensure } from "@/shared/kernel";
import { SocialError } from "./errors";

/** Letters, presents, and words out loud at a neighbor's café: all reach somebody who did not ask for them. */
export const canTalkToNeighbors = (level: number): boolean => level >= NEIGHBOR_TALK_LEVEL;

export function assertCanWriteLetters(level: number): void {
  ensure(canTalkToNeighbors(level), SocialError.lettersLocked, { unlockLevel: NEIGHBOR_TALK_LEVEL });
}

/** At home there is no level: whoever hears it chose to visit. */
export function assertCanSpeakAt({ speakerId, hostId, speakerLevel }: { speakerId: string; hostId: string; speakerLevel: number }): void {
  ensure(speakerId === hostId || canTalkToNeighbors(speakerLevel), SocialError.speechLocked, { unlockLevel: NEIGHBOR_TALK_LEVEL });
}
