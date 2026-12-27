"use client";

import { canTalkToNeighbors, type GiftView, type LetterView } from "@/modules/social/client";
import type { GameSnapshot } from "../../application/snapshot";
import { GiftRow } from "../gifts/gift-row";
import { Portrait } from "../hud/portrait";
import { wrappedGifts } from "../gifts/gift-text";
import { PanelShell } from "../panels/panel-shell";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { senderName, senderOf, sentAgoText } from "./letter-text";
import { LettersLocked } from "./letters-locked";

type MailboxDialogProps = {
  snapshot: Pick<GameSnapshot, "letters" | "gifts" | "neighbors" | "progress">;
  nowMs: number;
  onOpen: (letter: LetterView) => void;
  onOpenGift: (giftId: string) => void;
  /** To choose which neighbor to write to. */
  onWrite: () => void;
  onClose: () => void;
};

/** The presents and the letters neighbors sent. A new one stays closed: what is in it is only for whoever opens it. */
export function MailboxDialog({ snapshot: { letters, gifts, neighbors, progress }, nowMs, onOpen, onOpenGift, onWrite, onClose }: MailboxDialogProps) {
  const canWrite = canTalkToNeighbors(progress.level);
  const giftRow = (gift: GiftView) => (
    <li key={gift.id}>
      <GiftRow gift={gift} neighbors={neighbors} nowMs={nowMs} onOpen={() => onOpenGift(gift.id)} />
    </li>
  );
  return (
    <PanelShell title="Caixa de correio" onClose={onClose}>
      {letters.length + gifts.received.length === 0 ? (
        <p className="gm-note p-4 text-sm">Nenhuma cartinha ainda.{canWrite && " Que tal escrever a primeira para um vizinho?"}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {wrappedGifts(gifts.received).map(giftRow)}
          {letters.map((letter) => {
            const sender = senderOf(letter, neighbors);
            return (
              <li key={letter.id}>
                <button type="button" onClick={() => onOpen(letter)} className={cx("gm-slot gm-letter-row", !letter.isRead && "bg-[#fff1c4]!")}>
                  {sender && <Portrait art={avatarArt(sender.avatarKey)} />}
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="gm-title block truncate">{senderName(letter, neighbors)}</span>
                    <span className={cx("block truncate text-sm", letter.isRead ? ui.muted : "font-bold")}>
                      {letter.isRead ? letter.text : "Cartinha nova!"}
                    </span>
                  </span>
                  <span className={cx("shrink-0 text-xs", ui.muted)}>{sentAgoText(letter.sentAt, nowMs)}</span>
                  {!letter.isRead && <span aria-hidden className="gm-icon gm-icon-letter size-9" />}
                </button>
              </li>
            );
          })}
          {gifts.received.filter(({ opened }) => opened).map(giftRow)}
        </ul>
      )}
      {canWrite ? (
        <button type="button" onClick={onWrite} className={cx(ui.button, ui.primary, "mt-3 w-full")}>
          Escrever para um vizinho
        </button>
      ) : (
        <LettersLocked className="mt-3" />
      )}
    </PanelShell>
  );
}
