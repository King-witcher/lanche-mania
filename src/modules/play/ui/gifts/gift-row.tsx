import type { GiftView } from "@/modules/social/client";
import { findFurniture } from "@/modules/catalog";
import type { NeighborView } from "../../application/contracts/snapshot";
import { Portrait } from "../kit/portrait";
import { senderName, senderOf } from "../letters/letter-text";
import { SentAgo } from "../letters/sent-ago";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";

type GiftRowProps = { gift: GiftView; neighbors: readonly NeighborView[]; onOpen: () => void };

/** A present in the mailbox, among the letters. Wrapped, it does not say what it is. */
export function GiftRow({ gift, neighbors, onOpen }: GiftRowProps) {
  const giver = senderOf(gift, neighbors);
  const { opened } = gift;
  return (
    <button type="button" onClick={onOpen} className={cx("gm-slot gm-letter-row", !opened && "bg-[#fff1c4]!")}>
      {giver && <Portrait art={avatarArt(giver.avatarKey)} />}
      <span className="min-w-0 flex-1 leading-tight">
        <span className="gm-title block truncate">{gift.signature ?? senderName(gift, neighbors)}</span>
        <span className={cx("block truncate text-sm", opened ? ui.muted : "font-bold")}>
          {opened ? `Presente: ${opened.name ?? findFurniture(opened.furnitureKey)?.name ?? "uma lembrança"}` : "Um presente para você!"}
        </span>
      </span>
      <span className={cx("shrink-0 text-xs", ui.muted)}>
        <SentAgo at={gift.sentAt} />
      </span>
      <span aria-hidden className={cx("gm-icon gm-icon-gift size-9", opened && "opacity-60")} />
    </button>
  );
}
