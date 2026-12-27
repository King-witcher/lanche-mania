"use client";

import { canTalkToNeighbors } from "@/modules/social/client";
import { readLetter } from "../actions";
import type { Overlay } from "../interaction/overlay";
import type { OverlayContext } from "../overlays/overlay-context";
import { LetterReader } from "./letter-reader";
import { MailboxDialog } from "./mailbox-dialog";

type LetterOverlayProps = OverlayContext & { overlay: Extract<Overlay, { kind: "mailbox" | "letter" }> };

/** The player's mailbox at home, or a letter from it. */
export function LetterOverlay({ overlay, snapshot, run, setOverlay, close }: LetterOverlayProps) {
  switch (overlay.kind) {
    case "mailbox":
      return (
        <MailboxDialog
          snapshot={snapshot}
          onOpen={(letter) => setOverlay({ kind: "letter", letter })}
          onOpenGift={(giftId) => setOverlay({ kind: "gift", giftId })}
          onWrite={() => setOverlay({ kind: "panel", panel: "neighbors" })}
          onClose={close}
        />
      );

    case "letter": {
      const { letter } = overlay;
      return (
        <LetterReader
          key={letter.id}
          letter={letter}
          neighbors={snapshot.neighbors}
          canReply={canTalkToNeighbors(snapshot.progress.level)}
          onRead={() => void run(() => readLetter(letter.id))}
          onReply={() => setOverlay({ kind: "write-letter", toId: letter.senderId, replyTo: letter })}
          onBack={() => setOverlay({ kind: "mailbox" })}
          onClose={close}
        />
      );
    }
  }
}
