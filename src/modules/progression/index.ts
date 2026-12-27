import "server-only";
import type { Db } from "@/shared/db";
import { buyXpBoost, type BuyXpBoostInput } from "./application/buy-xp-boost";
import { claimChallenges, type ClaimChallengesInput } from "./application/claim-challenges";
import { claimMissions, type ClaimMissionsInput } from "./application/claim-missions";
import { getChallengesView } from "./application/get-challenges-view";
import { getLevel } from "./application/get-level";
import { getLevelProgress } from "./application/get-level-progress";
import { getLoyaltyView } from "./application/get-loyalty-view";
import { getProgressView } from "./application/get-progress-view";
import { getXpBoostView } from "./application/get-xp-boost-view";
import { grantXp, type GrantXpInput } from "./application/grant-xp";
import { initProgress, type InitProgressInput } from "./application/init-progress";
import { listLevels } from "./application/list-levels";
import { openChallenges, type OpenChallengesInput } from "./application/open-challenges";
import type { ProgressionDeps } from "./application/ports";
import { previewXpBoost, type PreviewXpBoostInput } from "./application/preview-xp-boost";
import { recordEvents, type RecordEventsInput } from "./application/record-events";
import { stampLoyaltyCard, type StampLoyaltyCardInput } from "./application/stamp-loyalty-card";
import type { SoldDish } from "./domain/xp-boost";
import { SqlChallengeRepository } from "./infrastructure/sql-challenge-repository";
import { SqlLoyaltyRepository } from "./infrastructure/sql-loyalty-repository";
import { SqlMissionRepository } from "./infrastructure/sql-mission-repository";
import { SqlProgressRepository } from "./infrastructure/sql-progress-repository";
import { SqlXpBoostRepository } from "./infrastructure/sql-xp-boost-repository";

/** Server API of the progression module. Pass a transaction to compose with other modules. */
export function progression(db: Db) {
  return progressionOver({
    progress: new SqlProgressRepository(db),
    missions: new SqlMissionRepository(db),
    challenges: new SqlChallengeRepository(db),
    loyalty: new SqlLoyaltyRepository(db),
    boosts: new SqlXpBoostRepository(db),
  });
}

/** The same API over any repositories: the tests of `play` keep them in memory. */
export function progressionOver(deps: ProgressionDeps) {
  return {
    initProgress: (input: InitProgressInput) => initProgress(deps, input),
    grantXp: (input: GrantXpInput) => grantXp(deps, input),
    recordEvents: (input: RecordEventsInput) => recordEvents(deps, input),
    claimMissions: (input: ClaimMissionsInput) => claimMissions(deps, input),
    openChallenges: (input: OpenChallengesInput) => openChallenges(deps, input),
    claimChallenges: (input: ClaimChallengesInput) => claimChallenges(deps, input),
    getChallengesView: (playerId: string) => getChallengesView(deps, playerId),
    getLevel: (playerId: string) => getLevel(deps, playerId),
    getLevelProgress: (playerId: string, xpToCome?: number) => getLevelProgress(deps, playerId, xpToCome),
    getProgressView: (playerId: string) => getProgressView(deps, playerId),
    stampLoyaltyCard: (input: StampLoyaltyCardInput) => stampLoyaltyCard(deps, input),
    getLoyaltyView: (playerId: string, now: Date) => getLoyaltyView(deps, playerId, now),
    buyXpBoost: (input: BuyXpBoostInput) => buyXpBoost(deps, input),
    previewXpBoost: <T extends SoldDish>(input: PreviewXpBoostInput<T>) => previewXpBoost(deps, input),
    getXpBoostView: (playerId: string, now: Date) => getXpBoostView(deps, playerId, now),
    listLevels: (playerIds: readonly string[]) => listLevels(deps, playerIds),
  };
}

export type Progression = ReturnType<typeof progression>;
export type { BuyXpBoostInput } from "./application/buy-xp-boost";
export type { ClaimChallengesInput, ClaimedChallenge } from "./application/claim-challenges";
export type { ClaimedMission, ClaimMissionsInput } from "./application/claim-missions";
export type { GrantXpInput } from "./application/grant-xp";
export type { InitProgressInput } from "./application/init-progress";
export type { OpenChallengesInput } from "./application/open-challenges";
export type { PreviewXpBoostInput, XpBoostPreview } from "./application/preview-xp-boost";
export type { RecordEventsInput, RecordEventsResult } from "./application/record-events";
export type { StampLoyaltyCardInput, StampLoyaltyCardResult } from "./application/stamp-loyalty-card";
export type { ChallengeView, LevelProgressView, LoyaltyView, MissionView, ProgressView, XpBoostView } from "./application/views";
export type { PlayerLevel, ProgressionDeps } from "./application/ports";
export type { ChallengeRecord } from "./application/challenge-ports";
export type { MissionRecord } from "./domain/advance-path";
export type { LevelGained, XpGain } from "./domain/levels";
export type { ProgressEvent, WorldFacts } from "./domain/missions";
export type { ProgressionErrorCode } from "./domain/errors";
