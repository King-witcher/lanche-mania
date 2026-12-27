"use client";

import { type Dispatch, type SetStateAction, useCallback, useMemo } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { wrappedGifts } from "../gifts/gift-text";
import { useGiftNews } from "../gifts/use-gift-news";
import { isDraft, type Overlay } from "../interaction/overlay";
import type { ToastTone } from "../state/use-toasts";
import { unreadLetters } from "./letter-text";
import { useLetterNews } from "./use-letter-news";

type Options = {
  snapshot: GameSnapshot;
  /** A beginner cannot open the mailbox yet, and hears of it later. */
  enabled: boolean;
  /** Nothing over the scene: the news of a present waits for it. */
  isClear: boolean;
  pushToast: (text: string, tone: ToastTone, onOpen?: () => void) => void;
  setOverlay: Dispatch<SetStateAction<Overlay>>;
};

/** What waits in the player's mailbox: how many letters to read and presents to open. Tells of each new one. */
export function useMail({ snapshot, enabled, isClear, pushToast, setOverlay }: Options) {
  // A notice stays for a while: what the player began to write since then is not thrown away for it.
  const openGift = useCallback((giftId: string) => setOverlay((open) => (isDraft(open) ? open : { kind: "gift", giftId })), [setOverlay]);
  const tellLetters = useCallback((text: string) => pushToast(text, "celebrate"), [pushToast]);
  const tellGift = useCallback(
    (text: string, giftId: string) => pushToast(text, "celebrate", () => openGift(giftId)),
    [pushToast, openGift],
  );
  useLetterNews(snapshot, enabled, tellLetters);
  useGiftNews(snapshot, enabled && isClear, tellGift);

  const { received } = snapshot.gifts;
  return useMemo(() => {
    const letters = unreadLetters(snapshot.letters).length;
    const wrapped = wrappedGifts(received);
    return { letters, gifts: wrapped.length, wrapped, count: letters + wrapped.length, openGift };
  }, [snapshot.letters, received, openGift]);
}

export type Mail = ReturnType<typeof useMail>;
