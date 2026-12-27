"use client";

import Image from "next/image";
import { findFurniture, isTrophy } from "@/modules/catalog";
import type { GiftView } from "@/modules/social/client";
import type { NeighborView } from "../../application/snapshot";
import { sentAgoText } from "../letters/letter-text";
import { PanelShell } from "../panels/panel-shell";
import { cx, ui } from "../theme";
import { Confetti } from "./confetti";
import { giverText, WRAPPING_ICONS } from "./gift-text";
import { useUnwrapping } from "./use-unwrapping";

type GiftReaderProps = {
  gift: GiftView;
  neighbors: readonly NeighborView[];
  nowMs: number;
  pending: boolean;
  /** Answers whether it was opened. */
  onOpen: () => Promise<boolean>;
  /** Absent when it is no longer in the chest. */
  onPlace?: () => void;
  /** Absent while the player cannot write letters, or when whoever gave it is gone, or was the game. */
  onThank?: () => void;
  onClose: () => void;
};

/** A present from the mailbox. Wrapped, it only says who it is from; opening it is what puts it in the chest. */
export function GiftReader({ gift, neighbors, nowMs, pending, onOpen, onPlace, onThank, onClose }: GiftReaderProps) {
  const isRare = gift.wrapping !== "plain";
  const { unwrapping, open } = useUnwrapping(onOpen, isRare);
  const isShaking = unwrapping === "shaking";
  const isSurprise = unwrapping === "surprise";
  // The server answers before the shaking ends: until then, nothing gives away what is inside.
  const opened = isShaking ? null : gift.opened;
  const piece = opened && findFurniture(opened.furnitureKey);
  const isPrize = piece !== null && piece !== undefined && isTrophy(piece.key);
  const howToGet = isPrize ? "Uma peça única, sua para sempre." : "Uma lembrança que só se ganha de um vizinho.";

  return (
    <PanelShell title={opened ? "Seu presente" : "Um presente!"} onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <p className="gm-title text-lg leading-tight wrap-anywhere">{giverText(gift, neighbors)}</p>
        <p className={cx("text-xs", ui.muted)}>{sentAgoText(gift.sentAt, nowMs)}</p>
        <div className="gm-gift-stage relative my-3 grid w-full place-items-center">
          {piece?.visual.sprite ? (
            <div
              className={cx("grid size-44 place-items-center", isSurprise && "gm-gift-surprise", isSurprise && isRare && "gm-level-rays")}
            >
              <Image
                src={piece.visual.sprite.front}
                alt=""
                width={176}
                height={176}
                unoptimized
                className={cx("size-44 object-contain", isPrize && "gm-trophy")}
              />
            </div>
          ) : (
            <span aria-hidden className={cx("gm-icon size-44", WRAPPING_ICONS[gift.wrapping], isShaking && "gm-gift-shake")} />
          )}
          {isSurprise && opened && <Confetti />}
        </div>
        {piece && (
          <div className={cx(isSurprise && "gm-gift-then [--after:250ms]")}>
            <p className="gm-title text-2xl leading-tight">{opened.name ?? piece.name}</p>
            <p className={cx("mt-1 text-sm", ui.muted)}>{onPlace ? "Já está no seu baú." : howToGet}</p>
          </div>
        )}
        {opened && opened.note !== "" && (
          <p
            className={cx(
              "gm-note mt-3 w-full p-3 text-left whitespace-pre-wrap wrap-anywhere",
              isSurprise && "gm-gift-then [--after:600ms]",
            )}
          >
            {opened.note}
          </p>
        )}
      </div>
      {/* Late too, or a second click on "Abrir" would land on what takes its place. */}
      <div className={cx("mt-4 flex flex-wrap gap-2", isSurprise && opened && "gm-gift-then [--after:900ms]")}>
        {!opened && (
          <button
            type="button"
            onClick={() => void open()}
            disabled={pending || isShaking}
            autoFocus
            className={cx(ui.button, ui.primary, "flex-1")}
          >
            {isShaking ? "Abrindo..." : "Abrir"}
          </button>
        )}
        {opened && onThank && (
          <button type="button" onClick={onThank} className={cx(ui.button, "flex-1")}>
            Agradecer
          </button>
        )}
        {opened && onPlace && (
          <button type="button" onClick={onPlace} className={cx(ui.button, ui.primary, "flex-1")}>
            Colocar na sala
          </button>
        )}
      </div>
    </PanelShell>
  );
}
