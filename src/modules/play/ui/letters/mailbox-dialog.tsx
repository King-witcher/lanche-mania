"use client";

import type { LetterView } from "@/modules/social/client";
import type { GameSnapshot } from "../../application/snapshot";
import { Portrait } from "../hud/portrait";
import { PanelShell } from "../panels/panel-shell";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { senderName, senderOf, sentAgoText } from "./letter-text";

type MailboxDialogProps = {
  snapshot: Pick<GameSnapshot, "letters" | "neighbors">;
  nowMs: number;
  onOpen: (letter: LetterView) => void;
  /** To choose which neighbor to write to. */
  onWrite: () => void;
  onClose: () => void;
};

/** The letters neighbors sent. A new one stays closed: what it says is only for whoever opens it. */
export function MailboxDialog({ snapshot: { letters, neighbors }, nowMs, onOpen, onWrite, onClose }: MailboxDialogProps) {
  return (
    <PanelShell title="Caixa de correio" onClose={onClose}>
      {letters.length === 0 ? (
        <p className="gm-note p-4 text-sm">Nenhuma cartinha ainda. Que tal escrever a primeira para um vizinho?</p>
      ) : (
        <ul className="flex flex-col gap-2">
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
        </ul>
      )}
      <button type="button" onClick={onWrite} className={cx(ui.button, ui.primary, "mt-3 w-full")}>
        Escrever para um vizinho
      </button>
    </PanelShell>
  );
}
