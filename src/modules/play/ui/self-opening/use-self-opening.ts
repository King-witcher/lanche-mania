"use client";

import type { GameSnapshot } from "../../application/contracts/snapshot";
import { useFarewell } from "../farewell/use-farewell";
import { useLevelUp } from "../level-up/use-level-up";
import { useRefundNotice } from "../refund/use-refund-notice";
import { useDailyCard } from "../state/use-daily-card";
import type { RunAction } from "../state/use-game";
import { useWhatsNew } from "../whats-new/use-whats-new";
import { firstToOpen } from "./first-to-open";

type Options = {
  run: RunAction;
  snapshot: GameSnapshot;
  /** What opens by itself waits for the player to finish what is open. */
  isIdle: boolean;
  /** The screen is showing a beginner what to do next: not the time to say goodbye. */
  isGuided: boolean;
};

/** What opens by itself over the game, one at a time, and how to close it. */
export function useSelfOpening({ run, snapshot, isIdle, isGuided }: Options) {
  const { player, progress, wallet } = snapshot;
  const level = useLevelUp(player.id, progress.level);
  const refund = useRefundNotice(run, wallet);
  const whatsNew = useWhatsNew(player.id, progress.level);
  const dailyCard = useDailyCard(snapshot);
  const farewell = useFarewell(snapshot);

  // `known`: the page that comes from the server cannot tell what this browser has already shown.
  const canOpen = isIdle && level.known;
  const open = canOpen
    ? firstToOpen({ levelUp: level.levelUp, refund: refund.amount, releases: whatsNew.releases, scratchCard: dailyCard.open, farewell: isGuided ? null : farewell.farewell })
    : null;
  const closers = { "level-up": level.dismiss, refund: refund.dismiss, "whats-new": whatsNew.dismiss, "scratch-card": dailyCard.close, farewell: farewell.close };

  return { open, closers, dailyCard };
}

export type SelfOpening = ReturnType<typeof useSelfOpening>;
