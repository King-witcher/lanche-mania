"use client";

import { canTalkToNeighbors } from "@/modules/social/client";
import { openGift, sendGift } from "../actions";
import type { Overlay } from "../interaction/overlay";
import { storedCount } from "../interaction/layout-ops";
import { senderOf } from "../letters/letter-text";
import type { OverlayContext } from "../overlays/overlay-context";
import { GiftGiver } from "./gift-giver";
import { GiftReader } from "./gift-reader";

type GiftOverlayProps = OverlayContext & { overlay: Extract<Overlay, { kind: "gift" | "give-gift" }> };

/** A present from the player's mailbox, or one being chosen for a neighbor. */
export function GiftOverlay({ overlay, snapshot, cafe, nowMs, pending, run, layout, notify, setOverlay, close }: GiftOverlayProps) {
  const { gifts, neighbors, progress, wallet } = snapshot;
  if (overlay.kind === "give-gift") {
    const to = neighbors.find(({ id }) => id === overlay.toId);
    if (!to) return null;
    return (
      <GiftGiver
        to={to}
        initialNote={overlay.note}
        sent={gifts.sent}
        playerLevel={progress.level}
        wallet={wallet}
        nowMs={nowMs}
        pending={pending}
        onSend={async (gift) => (await run(() => sendGift(gift)))?.ok ?? false}
        notify={notify}
        onClose={close}
      />
    );
  }

  const gift = gifts.received.find(({ id }) => id === overlay.giftId);
  if (!gift) return null;
  const { opened } = gift;
  const giver = canTalkToNeighbors(progress.level) ? senderOf(gift, neighbors) : undefined;
  const place = (furnitureKey: string) => {
    close();
    layout.takeInHand(furnitureKey, { fromChest: true });
  };
  return (
    <GiftReader
      key={gift.id}
      gift={gift}
      neighbors={neighbors}
      nowMs={nowMs}
      pending={pending}
      onOpen={async () => (await run(() => openGift(gift.id)))?.ok ?? false}
      onPlace={opened && storedCount(cafe.stored, opened.furnitureKey) > 0 ? () => place(opened.furnitureKey) : undefined}
      onThank={giver && (() => setOverlay({ kind: "write-letter", toId: giver.id }))}
      onClose={close}
    />
  );
}
