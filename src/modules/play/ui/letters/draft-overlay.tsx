"use client";

import type { WalletView } from "@/modules/economy/client";
import type { SentGift } from "@/modules/social/client";
import type { NeighborView } from "../../application/contracts/snapshot";
import type { GiftInput, LetterInput } from "../action-input";
import { GiftGiver } from "../gifts/gift-giver";
import type { Draft } from "../interaction/overlay";
import { LetterWriter } from "./letter-writer";

type DraftOverlayProps = {
  draft: Draft;
  neighbors: readonly NeighborView[];
  /** Of whoever writes, at home or on a visit. */
  sender: { level: number; wallet: WalletView; sentGifts: readonly SentGift[] };
  pending: boolean;
  /** Both answer whether the server took it. */
  sendLetter: (letter: LetterInput) => Promise<boolean>;
  sendGift: (gift: GiftInput) => Promise<boolean>;
  setDraft: (draft: Draft) => void;
  notify: (text: string) => void;
  onClose: () => void;
};

/** A letter being written to a neighbor, or a present being chosen for them: the same at home and on a visit. */
export function DraftOverlay({ draft, neighbors, sender, pending, sendLetter, sendGift, setDraft, notify, onClose }: DraftOverlayProps) {
  const to = neighbors.find(({ id }) => id === draft.toId);
  if (!to) return null;
  const common = { to, pending, notify, onClose };
  if (draft.kind === "write-letter") {
    return (
      <LetterWriter
        {...common}
        replyTo={draft.replyTo}
        initialText={draft.text}
        onSend={sendLetter}
        onGift={(note) => setDraft({ kind: "give-gift", toId: to.id, note })}
      />
    );
  }
  return (
    <GiftGiver
      {...common}
      initialNote={draft.note}
      sent={sender.sentGifts}
      playerLevel={sender.level}
      wallet={sender.wallet}
      onSend={sendGift}
    />
  );
}
