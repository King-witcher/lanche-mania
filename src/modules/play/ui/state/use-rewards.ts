"use client";

import { useState } from "react";
import type { LoyaltyCardProps } from "@/modules/progression/client";
import { playSuccess } from "../audio/use-sound-effects";
import type { ActionResult, GameSnapshot } from "../../application/snapshot";
import { claimAllMissions, claimChallenge, claimMission, stampLoyaltyCard } from "../actions";
import { waitingRewards } from "./goal-sections";
import type { RunAction } from "./use-game";

/** What the player collects by clicking: missions, challenges and the stamp of the loyalty card. */
export function useRewards(run: RunAction, { challenges, loyalty, progress }: GameSnapshot, pending: boolean) {
  const [claiming, setClaiming] = useState(false);

  const claim = async (action: () => Promise<ActionResult>) => {
    setClaiming(true);
    const result = await run(action);
    setClaiming(false);
    return result?.ok ?? false;
  };

  const claimGoal = async (action: () => Promise<ActionResult>) => {
    if (await claim(action)) playSuccess();
  };

  const loyaltyCard: LoyaltyCardProps = {
    loyalty,
    level: progress.level,
    stamping: claiming || pending,
    onStamp: () => void claim(stampLoyaltyCard),
  };

  const waiting = waitingRewards({ challenges, loyalty, progress });

  return {
    claiming,
    claimOne: (missionKey: string) => void claimGoal(() => claimMission(missionKey)),
    claimChallenge: (challengeId: string) => void claimGoal(() => claimChallenge(challengeId)),
    claimAll: () => void claimGoal(claimAllMissions),
    loyaltyCard,
    /** Rewards to collect by section of the missions panel, the stamp included. */
    waiting,
    /** The ones "claim all" collects: the stamp has its own button. */
    claimable: waiting.today + waiting.more - (loyalty.canStamp ? 1 : 0),
  };
}

export type Rewards = ReturnType<typeof useRewards>;
