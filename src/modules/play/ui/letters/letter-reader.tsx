"use client";

import { useEffect, useRef } from "react";
import type { LetterView } from "@/modules/social/client";
import type { NeighborView } from "../../application/snapshot";
import { cx, ui } from "../theme";
import { LetterSheet } from "./letter-sheet";
import { senderName, senderOf, sentAgoText } from "./letter-text";

type LetterReaderProps = {
  letter: LetterView;
  neighbors: readonly NeighborView[];
  nowMs: number;
  /** Another action is running: marking it read waits for it. */
  pending: boolean;
  onRead: () => void;
  onReply: () => void;
  onBack: () => void;
  onClose: () => void;
};

/** A letter from the mailbox, unfolded. Opening it is what marks it read. */
export function LetterReader({ letter, neighbors, nowMs, pending, onRead, onReply, onBack, onClose }: LetterReaderProps) {
  const sender = senderOf(letter, neighbors);
  const asked = useRef(letter.isRead);
  useEffect(() => {
    // Once: refused or offline, it stays unread until it is opened again.
    if (asked.current || pending) return;
    asked.current = true;
    onRead();
  }, [pending, onRead]);

  return (
    <LetterSheet
      title={`De ${senderName(letter, neighbors)}`}
      avatarKey={sender?.avatarKey}
      detail={sentAgoText(letter.sentAt, nowMs)}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onBack} className={ui.button}>
            Guardar
          </button>
          {sender && (
            <button type="button" onClick={onReply} className={cx(ui.button, ui.primary, "flex-1")}>
              Responder
            </button>
          )}
        </>
      }
    >
      <p className="gm-letter-lines gm-scroll whitespace-pre-wrap wrap-anywhere">{letter.text}</p>
    </LetterSheet>
  );
}
