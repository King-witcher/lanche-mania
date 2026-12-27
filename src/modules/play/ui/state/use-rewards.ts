"use client";

import { useState } from "react";
import type { LoyaltyCardProps } from "@/modules/progression/client";
import { playSuccess } from "../audio/use-sound-effects";
import type { ActionResult, GameSnapshot } from "../../application/contracts/snapshot";
import { claimAllMissions, claimChallenge, claimMission, stampLoyaltyCard } from "../actions";
import { waitingRewards } from "./goal-sections";
import type { RunAction } from "./use-game";

/** What the player collects by clicking: missions, challenges and the scratch card of the day. */
export function useRewards(run: RunAction, { challenges, loyalty, progress }: GameSnapshot, pending: boolean) {
  const [claiming, setClaiming] = useState(false);

  const claim = async (action: () => Promise<ActionResult>) => {
    setClaiming(true);
    const result = await run(action);
    setClaiming(false);
    return result?.ok ?? false;
  };

  const claimGoal = async (action: () => Promise<ActionResult>) => {
    const claimed = await claim(action);
    if (claimed) playSuccess();
    return claimed;
  };

  const loyaltyCard: LoyaltyCardProps = {
    loyalty,
    level: progress.level,
    disabled: claiming || pending,
    onStamp: () => claimGoal(stampLoyaltyCard),
  };

  const waiting = waitingRewards({ challenges, progress });

  return {
    claiming,
    claimOne: (missionKey: string) => void claimGoal(() => claimMission(missionKey)),
    claimChallenge: (challengeId: string) => void claimGoal(() => claimChallenge(challengeId)),
    claimAll: () => void claimGoal(claimAllMissions),
    loyaltyCard,
    /** Rewards to collect by section of the missions panel. */
    waiting,
    claimable: waiting.today + waiting.more,
  };
}

export type Rewards = ReturnType<typeof useRewards>;
