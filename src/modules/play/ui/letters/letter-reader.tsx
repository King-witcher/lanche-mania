"use client";

import { useEffect, useRef } from "react";
import type { LetterView } from "@/modules/social/client";
import type { NeighborView } from "../../application/snapshot";
import { cx, ui } from "../theme";
import { LetterSheet } from "./letter-sheet";
import { senderName, senderOf, sentAgoText } from "./letter-text";
import { LettersLocked } from "./letters-locked";
import { PastLetters } from "./past-letters";
import { useCorrespondence } from "./use-correspondence";

type LetterReaderProps = {
  letter: LetterView;
  neighbors: readonly NeighborView[];
  nowMs: number;
  /** Another action is running: marking it read waits for it. */
  pending: boolean;
  /** The player reached the level that writes letters. */
  canReply: boolean;
  onRead: () => void;
  onReply: () => void;
  onBack: () => void;
  onClose: () => void;
};

/** A letter from the mailbox, unfolded, with the others exchanged with its sender under it. Opening it is what marks it read. */
export function LetterReader({ letter, neighbors, nowMs, pending, canReply, onRead, onReply, onBack, onClose }: LetterReaderProps) {
  const sender = senderOf(letter, neighbors);
  const name = senderName(letter, neighbors);
  const others = useCorrespondence(letter.senderId).filter(({ id }) => id !== letter.id);
  const asked = useRef(letter.isRead);
  useEffect(() => {
    // Once: refused or offline, it stays unread until it is opened again.
    if (asked.current || pending) return;
    asked.current = true;
    onRead();
  }, [pending, onRead]);

  return (
    <LetterSheet
      title={`De ${name}`}
      avatarKey={sender?.avatarKey}
      detail={sentAgoText(letter.sentAt, nowMs)}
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
      <div className="gm-letter-body gm-scroll">
        <p className="gm-letter-lines whitespace-pre-wrap wrap-anywhere">{letter.text}</p>
        {others.length > 0 && (
          <section className="shrink-0">
            <h3 className="mb-1 text-sm font-bold">Outras cartinhas entre vocês</h3>
            <PastLetters letters={others} neighborId={letter.senderId} neighborName={name} nowMs={nowMs} />
          </section>
        )}
      </div>
    </LetterSheet>
  );
}
