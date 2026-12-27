"use client";

import { useEffect, useRef } from "react";
import type { LetterView } from "@/modules/social/client";
import type { NeighborView } from "../../application/contracts/snapshot";
import { cx, ui } from "../theme";
import { LetterLines } from "./letter-lines";
import { LetterSheet } from "./letter-sheet";
import { senderName, senderOf } from "./letter-text";
import { LettersLocked } from "./letters-locked";
import { SentAgo } from "./sent-ago";

type LetterReaderProps = {
  letter: LetterView;
  neighbors: readonly NeighborView[];
  /** The player reached the level that writes letters. */
  canReply: boolean;
  onRead: () => void;
  onReply: () => void;
  onBack: () => void;
  onClose: () => void;
};

/** A letter from the mailbox, unfolded. Opening it is what marks it read. */
export function LetterReader({ letter, neighbors, canReply, onRead, onReply, onBack, onClose }: LetterReaderProps) {
  const sender = senderOf(letter, neighbors);
  const asked = useRef(letter.isRead);
  useEffect(() => {
    // Once: refused or offline, it stays unread until it is opened again.
    if (asked.current) return;
    asked.current = true;
    onRead();
  }, [onRead]);

  return (
    <LetterSheet
      title={`De ${senderName(letter, neighbors)}`}
      avatarKey={sender?.avatarKey}
      detail={<SentAgo at={letter.sentAt} />}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onBack} className={ui.button}>
            Guardar
          </button>
          {sender && !canReply && <LettersLocked className="flex-1" />}
          {sender && canReply && (
            <button type="button" onClick={onReply} className={cx(ui.button, ui.primary, "flex-1")}>
              Responder
            </button>
          )}
        </>
      }
    >
      <LetterLines text={letter.text} />
    </LetterSheet>
  );
}
