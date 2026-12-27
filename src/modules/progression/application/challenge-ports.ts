import type { ChallengeTrack } from "@/modules/catalog";
import type { ChallengeState } from "../domain/challenges/challenge-progress";
import type { DrawnChallenge, RecentChallenge } from "../domain/challenges/draw-challenges";

export type ChallengeRecord = DrawnChallenge &
  ChallengeState & {
    id: string;
    track: ChallengeTrack;
    endsAt: Date;
    completedAt: Date | null;
    claimedAt: Date | null;
  };

export type NewChallenge = DrawnChallenge & { track: ChallengeTrack; endsAt: Date };

export interface ChallengeRepository {
  /** Given to the player and neither claimed nor expired, oldest first. */
  listOpen(playerId: string): Promise<ChallengeRecord[]>;
  /** Those of these ids that belong to the player, in no particular order. */
  findAll(playerId: string, ids: readonly string[]): Promise<ChallengeRecord[]>;
  /** The latest deadline of each track after `since`; claimed and expired ones count too. */
  latestDeadlines(playerId: string, since: Date): Promise<{ track: ChallengeTrack; endsAt: Date }[]>;
  /** The last ones given in a track, whatever became of them. */
  listRecent(playerId: string, track: ChallengeTrack, limit: number): Promise<RecentChallenge[]>;
  /** Which of these launched ones the player already got. */
  listReceived(playerId: string, specialKeys: readonly string[]): Promise<string[]>;
  add(playerId: string, challenges: readonly (NewChallenge & ChallengeState)[], now: Date): Promise<void>;
  saveProgress(playerId: string, id: string, state: ChallengeState, completedAt: Date | null): Promise<void>;
  /** Closes the ones whose deadline passed before they were done. */
  expire(playerId: string, now: Date): Promise<void>;
  markClaimed(playerId: string, ids: readonly string[], now: Date): Promise<void>;
}
