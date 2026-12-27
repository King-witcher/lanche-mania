"use client";

import type { RefObject } from "react";
import type { SeatSpot } from "@/modules/cafe/client";
import { messages } from "@/modules/social/client";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { ClickHoverTip } from "../hud/click-hover-tip";
import { LETTERS_LOCKED_TEXT } from "../letters/letter-text";
import { DOOR_ID, MAILBOX_ID, ME_ID, type SceneHandle } from "../scene/types";
import { type Store, useStore } from "../kit/store";
import { VisitHoverTip } from "./visit-hover-tip";

type VisitHintsProps = {
  scene: RefObject<SceneHandle | null>;
  snapshot: VisitSnapshot;
  /** What is under the mouse. Only this follows it, or the whole screen would draw again at each piece. */
  hovered: Store<string | null>;
  /** Where the visitor is sitting. */
  seat: SeatSpot | null;
  canTalk: boolean;
  isSpeaking: boolean;
  isEating: boolean;
};

/** What a click does on what is under the mouse, while nothing is open. */
export function VisitHints({ scene, snapshot, hovered, seat, canTalk, isSpeaking, isEating }: VisitHintsProps) {
  const itemId = useStore(hovered);
  const writeText = canTalk ? `Escrever para ${snapshot.host.displayName} ou dar um presente` : LETTERS_LOCKED_TEXT;
  if (!itemId) return null;
  return (
    <>
      {itemId === DOOR_ID && <ClickHoverTip scene={scene} itemId={DOOR_ID} text="Voltar para casa" />}
      {itemId === MAILBOX_ID && <ClickHoverTip scene={scene} itemId={MAILBOX_ID} text={writeText} />}
      {itemId === ME_ID && !isSpeaking && (
        <ClickHoverTip scene={scene} itemId={ME_ID} text={canTalk ? "Falar" : messages["social.speech_locked"]} />
      )}
      {!isEating && <VisitHoverTip snapshot={snapshot} itemId={itemId} seat={seat} scene={scene} />}
    </>
  );
}
