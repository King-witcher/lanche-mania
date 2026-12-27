"use client";

import { canTalkToNeighbors } from "@/modules/social/client";
import { openGift } from "../actions";
import type { Overlay } from "../interaction/overlay";
import { storedCount } from "../interaction/layout-ops";
import { senderOf } from "../letters/letter-text";
import type { OverlayContext } from "../overlays/overlay-context";
import { wasTaken } from "../state/use-server-line";
import { GiftReader } from "./gift-reader";

type GiftOverlayProps = OverlayContext & { overlay: Extract<Overlay, { kind: "gift" }> };

/** A present from the player's mailbox. */
export function GiftOverlay({ overlay, snapshot, cafe, pending, run, layout, setOverlay, close }: GiftOverlayProps) {
  const { gifts, neighbors, progress } = snapshot;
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
      pending={pending}
      onOpen={() => wasTaken(run(() => openGift(gift.id)))}
      onPlace={opened && storedCount(cafe.stored, opened.furnitureKey) > 0 ? () => place(opened.furnitureKey) : undefined}
      onThank={giver && (() => setOverlay({ kind: "write-letter", toId: giver.id }))}
      onClose={close}
    />
  );
}
