import type { MissionRecord } from "../domain/advance-path";
import type { EventTally } from "../domain/tallies";

/** The missions of the path and the totals they count. */
export interface MissionRepository {
  /** Every mission opened so far, claimed ones included. */
  list(playerId: string): Promise<MissionRecord[]>;
  /** Opens the new ones and saves how far the others went. It does not claim: that is `markClaimed`. */
  save(playerId: string, missions: readonly MissionRecord[], now: Date): Promise<void>;
  markClaimed(playerId: string, missionKeys: readonly string[], now: Date): Promise<void>;

  /** The player's totals since the start. */
  listTallies(playerId: string): Promise<EventTally[]>;
  /** Adds to the player's totals. `tallies` has at most one entry per type and subject. */
  addTallies(playerId: string, tallies: readonly EventTally[]): Promise<void>;
}
