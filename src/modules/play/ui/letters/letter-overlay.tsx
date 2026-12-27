"use client";

import { canTalkToNeighbors } from "@/modules/social/client";
import { readLetter, sendLetter } from "../actions";
import type { Overlay } from "../interaction/overlay";
import type { OverlayContext } from "../overlays/overlay-context";
import { LetterReader } from "./letter-reader";
import { LetterWriter } from "./letter-writer";
import { MailboxDialog } from "./mailbox-dialog";

type LetterOverlayProps = OverlayContext & { overlay: Extract<Overlay, { kind: "mailbox" | "letter" | "write-letter" }> };

/** The player's mailbox at home, a letter from it, or one being written. */
export function LetterOverlay({ overlay, snapshot, nowMs, pending, run, notify, setOverlay, close }: LetterOverlayProps) {
  switch (overlay.kind) {
    case "mailbox":
      return (
        <MailboxDialog
          snapshot={snapshot}
          nowMs={nowMs}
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
          nowMs={nowMs}
          pending={pending}
          canReply={canTalkToNeighbors(snapshot.progress.level)}
          onRead={() => void run(() => readLetter(letter.id))}
          onReply={() => setOverlay({ kind: "write-letter", toId: letter.senderId, replyTo: letter })}
          onBack={() => setOverlay({ kind: "mailbox" })}
          onClose={close}
        />
      );
    }

    case "write-letter": {
      const to = snapshot.neighbors.find(({ id }) => id === overlay.toId);
      if (!to) return null;
      return (
        <LetterWriter
          to={to}
          replyTo={overlay.replyTo}
          nowMs={nowMs}
          pending={pending}
          onSend={async (letter) => (await run(() => sendLetter(letter)))?.ok ?? false}
          onGift={(note) => setOverlay({ kind: "give-gift", toId: to.id, note })}
          notify={notify}
          onClose={close}
        />
      );
    }
  }
}
