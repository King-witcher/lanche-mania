"use client";

import type { RefObject } from "react";
import { destinationOf } from "@/modules/social/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { mailText } from "../gifts/gift-text";
import { GuideBalloon } from "../guide/guide-balloon";
import { canEditPiece, type TutorialStage } from "../guide/tutorial";
import type { Mail } from "../letters/use-mail";
import { MAILBOX_ID, ME_ID, type SceneHandle, type ScenePerson } from "../scene/types";
import { type Store, useStore } from "../kit/store";
import { ClickHoverTip } from "./click-hover-tip";
import { CounterHoverTip } from "./counter-hover-tip";
import { PieceHoverTip } from "./piece-hover-tip";
import { StoveHoverTip } from "./stove-hover-tip";

type SceneHintsProps = {
  scene: RefObject<SceneHandle | null>;
  snapshot: GameSnapshot;
  /** What is under the mouse. Only this follows it, or the whole screen would draw again at each piece. */
  hovered: Store<string | null>;
  people: readonly ScenePerson[];
  /** Playing with nothing open: the mouse has something to say. */
  isIdle: boolean;
  /** What the mission points at, if it is in the scene. */
  balloon: { itemId: string; text: string } | null;
  tutorial: TutorialStage;
  mail: Mail;
  isSpeaking: boolean;
};

/** What shows next to the things of the scene without a click: the balloon of the mission and what is under the mouse. */
export function SceneHints({ scene, snapshot, hovered, people, isIdle, balloon, tutorial, mail, isSpeaking }: SceneHintsProps) {
  const hoveredId = useStore(hovered);
  const piece = snapshot.cafe.items.find(({ id }) => id === hoveredId);
  const me = people.find(({ isMe }) => isMe);
  // In their chair, or on the way to it, the player wants to see themselves there.
  const isMySeat = piece?.kind === "chair" && me !== undefined && isAt(piece, destinationOf(me));
  // The tooltip takes the place of the balloon, except on the very item it points at.
  const tipAt = isIdle && piece && !isMySeat && hoveredId !== balloon?.itemId ? hoveredId : null;

  if (tipAt) {
    if (snapshot.kitchen.stoves.some(({ id }) => id === tipAt)) return <StoveHoverTip snapshot={snapshot} itemId={tipAt} scene={scene} />;
    if (snapshot.kitchen.counters.some(({ id }) => id === tipAt))
      return <CounterHoverTip snapshot={snapshot} itemId={tipAt} scene={scene} />;
    return <PieceHoverTip snapshot={snapshot} itemId={tipAt} hasMenu={canEditPiece(tutorial, piece?.kind)} scene={scene} />;
  }
  return (
    <>
      {balloon && <GuideBalloon scene={scene} {...balloon} />}
      {isIdle && hoveredId === MAILBOX_ID && (
        <ClickHoverTip scene={scene} itemId={MAILBOX_ID} text={mail.count > 0 ? `Abrir: ${mailText(mail)}` : "Abrir a caixa de correio"} />
      )}
      {isIdle && hoveredId === ME_ID && !isSpeaking && <ClickHoverTip scene={scene} itemId={ME_ID} text="Falar" />}
    </>
  );
}

const isAt = (piece: { x: number; y: number }, { x, y }: { x: number; y: number }) => piece.x === x && piece.y === y;
