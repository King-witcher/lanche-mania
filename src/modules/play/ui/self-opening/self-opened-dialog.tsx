"use client";

import type { LoyaltyCardProps } from "@/modules/progression/client";
import { alreadyHasIn } from "../../application/level-unlocks";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import type { Overlay } from "../interaction/overlay";
import { FarewellDialog } from "../farewell/farewell-dialog";
import { LevelUpDialog } from "../level-up/level-up-dialog";
import { LoyaltyDialog } from "../panels/loyalty-dialog";
import { RefundDialog } from "../refund/refund-dialog";
import { WhatsNewDialog } from "../whats-new/whats-new-dialog";
import type { SelfOpening } from "./use-self-opening";

type SelfOpenedDialogProps = {
  opening: SelfOpening;
  snapshot: GameSnapshot;
  loyaltyCard: LoyaltyCardProps;
  /** Where the congratulations lead: the menu or the shop. */
  onShow: (overlay: Overlay) => void;
};

export function SelfOpenedDialog({ opening: { open, closers }, snapshot, loyaltyCard, onShow }: SelfOpenedDialogProps) {
  if (!open) return null;
  const close = closers[open.kind];
  switch (open.kind) {
    case "level-up":
      return <LevelUpDialog levelUp={open.levelUp} has={alreadyHasIn(snapshot)} onClose={close} onShow={onShow} />;
    case "refund":
      return <RefundDialog amount={open.amount} onClose={close} />;
    case "whats-new":
      return <WhatsNewDialog releases={open.releases} playerLevel={snapshot.progress.level} onClose={close} />;
    case "scratch-card":
      return <LoyaltyDialog {...loyaltyCard} onClose={close} />;
    case "farewell":
      return <FarewellDialog farewell={open.farewell} waiters={snapshot.dining.waiters} onClose={close} />;
  }
}
