import "server-only";
import type { Db } from "@/shared/db";
import { claimMission, type ClaimMissionInput } from "./application/claim-mission";
import { getLoyaltyView } from "./application/get-loyalty-view";
import { getProgressView } from "./application/get-progress-view";
import { grantXp, type GrantXpInput } from "./application/grant-xp";
import { initProgress, type InitProgressInput } from "./application/init-progress";
import { listLevels } from "./application/list-levels";
import { recordEvents, type RecordEventsInput } from "./application/record-events";
import { stampLoyaltyCard, type StampLoyaltyCardInput } from "./application/stamp-loyalty-card";
import { SqlProgressRepository } from "./infrastructure/sql-progress-repository";

/** Server API of the progression module. Pass a transaction to compose with other modules. */
export function progression(db: Db) {
  const deps = { progress: new SqlProgressRepository(db) };
  return {
    initProgress: (input: InitProgressInput) => initProgress(deps, input),
    grantXp: (input: GrantXpInput) => grantXp(deps, input),
    recordEvents: (input: RecordEventsInput) => recordEvents(deps, input),
    claimMission: (input: ClaimMissionInput) => claimMission(deps, input),
    getProgressView: (playerId: string) => getProgressView(deps, playerId),
    stampLoyaltyCard: (input: StampLoyaltyCardInput) => stampLoyaltyCard(deps, input),
    getLoyaltyView: (playerId: string, now: Date) => getLoyaltyView(deps, playerId, now),
    listLevels: (playerIds: readonly string[]) => listLevels(deps, playerIds),
  };
}

export type Progression = ReturnType<typeof progression>;
export type { ClaimMissionInput, ClaimMissionResult } from "./application/claim-mission";
export type { GrantXpInput } from "./application/grant-xp";
export type { InitProgressInput } from "./application/init-progress";
export type { RecordEventsInput, RecordEventsResult } from "./application/record-events";
export type { StampLoyaltyCardInput, StampLoyaltyCardResult } from "./application/stamp-loyalty-card";
export type { LoyaltyView, MissionView, ProgressView } from "./application/views";
export type { PlayerLevel } from "./application/ports";
export type { LevelGained, XpGain } from "./domain/levels";
export type { ProgressEvent, WorldFacts } from "./domain/missions";
export type { ProgressionErrorCode } from "./domain/errors";
