import "server-only";
import type { Db } from "@/shared/db";
import { buyXpBoost, type BuyXpBoostInput } from "./application/buy-xp-boost";
import { claimChallenge, type ClaimChallengeInput } from "./application/claim-challenge";
import { claimMission, type ClaimMissionInput } from "./application/claim-mission";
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
import { recordEvents, type RecordEventsInput } from "./application/record-events";
import { spendXpBoost, type SpendXpBoostInput } from "./application/spend-xp-boost";
import { stampLoyaltyCard, type StampLoyaltyCardInput } from "./application/stamp-loyalty-card";
import type { SoldDish } from "./domain/xp-boost";
import { SqlChallengeRepository } from "./infrastructure/sql-challenge-repository";
import { SqlProgressRepository } from "./infrastructure/sql-progress-repository";

/** Server API of the progression module. Pass a transaction to compose with other modules. */
export function progression(db: Db) {
  const deps = { progress: new SqlProgressRepository(db), challenges: new SqlChallengeRepository(db) };
  return {
    initProgress: (input: InitProgressInput) => initProgress(deps, input),
    grantXp: (input: GrantXpInput) => grantXp(deps, input),
    recordEvents: (input: RecordEventsInput) => recordEvents(deps, input),
    claimMission: (input: ClaimMissionInput) => claimMission(deps, input),
    openChallenges: (input: OpenChallengesInput) => openChallenges(deps, input),
    claimChallenge: (input: ClaimChallengeInput) => claimChallenge(deps, input),
    getChallengesView: (playerId: string) => getChallengesView(deps, playerId),
    getLevel: (playerId: string) => getLevel(deps, playerId),
    getLevelProgress: (playerId: string) => getLevelProgress(deps, playerId),
    getProgressView: (playerId: string) => getProgressView(deps, playerId),
    stampLoyaltyCard: (input: StampLoyaltyCardInput) => stampLoyaltyCard(deps, input),
    getLoyaltyView: (playerId: string, now: Date) => getLoyaltyView(deps, playerId, now),
    buyXpBoost: (input: BuyXpBoostInput) => buyXpBoost(deps, input),
    spendXpBoost: <T extends SoldDish>(input: SpendXpBoostInput<T>) => spendXpBoost(deps, input),
    getXpBoostView: (playerId: string, now: Date) => getXpBoostView(deps, playerId, now),
    listLevels: (playerIds: readonly string[]) => listLevels(deps, playerIds),
  };
}

export type Progression = ReturnType<typeof progression>;
export type { BuyXpBoostInput } from "./application/buy-xp-boost";
export type { ClaimChallengeInput } from "./application/claim-challenge";
export type { ClaimMissionInput, ClaimMissionResult } from "./application/claim-mission";
export type { GrantXpInput } from "./application/grant-xp";
export type { InitProgressInput } from "./application/init-progress";
export type { OpenChallengesInput } from "./application/open-challenges";
export type { RecordEventsInput, RecordEventsResult } from "./application/record-events";
export type { SpendXpBoostInput } from "./application/spend-xp-boost";
export type { StampLoyaltyCardInput, StampLoyaltyCardResult } from "./application/stamp-loyalty-card";
export type { ChallengeView, LevelProgressView, LoyaltyView, MissionView, ProgressView, XpBoostView } from "./application/views";
export type { PlayerLevel } from "./application/ports";
export type { LevelGained, XpGain } from "./domain/levels";
export type { ProgressEvent, WorldFacts } from "./domain/missions";
export type { ProgressionErrorCode } from "./domain/errors";
