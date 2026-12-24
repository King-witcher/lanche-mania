/** Client-safe API of the progression module: view types, pure rules, texts, components. */
export type { ChallengeView, LevelProgressView, LoyaltyView, MissionView, ProgressView, XpBoostView } from "./application/views";
export type { LevelGained, XpGain } from "./domain/levels";
export type { ProgressEvent, WorldFacts } from "./domain/missions";
export type { ProgressionErrorCode } from "./domain/errors";
export { levelForXp } from "./domain/levels";
export { missionUnlockLevel } from "./domain/mission-requirements";
export { messages } from "./ui/messages";
export { XpBar, type XpBarProps } from "./ui/xp-bar";
export { LoyaltyCard, type LoyaltyCardProps } from "./ui/loyalty-card";
export { ChallengeList, timeLeft, type ChallengeListProps } from "./ui/challenge-list";
export { MissionReward } from "./ui/mission-reward";
export { MissionsPanel, type MissionsPanelProps } from "./ui/missions-panel";
