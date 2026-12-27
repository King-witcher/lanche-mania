"use client";

import Image from "next/image";
import { findFurniture, type GiftWrapping } from "@/modules/catalog";
import type { GiftView } from "@/modules/social/client";
import type { NeighborView } from "../../application/snapshot";
import { playSuccess } from "../audio/use-sound-effects";
import { senderName, sentAgoText } from "../letters/letter-text";
import { PanelShell } from "../panels/panel-shell";
import { cx, ui } from "../theme";

const WRAPPINGS: Record<GiftWrapping, string> = { plain: "/ui/gift_wrapped.png", golden: "/ui/gift_wrapped_gold.png" };

type GiftReaderProps = {
  gift: GiftView;
  neighbors: readonly NeighborView[];
  nowMs: number;
  pending: boolean;
  onOpen: () => void;
  /** Absent when it is no longer in the chest. */
  onPlace?: () => void;
  /** Absent while the player cannot write letters, or when whoever gave it is gone. */
  onThank?: () => void;
  onClose: () => void;
};

/** A present from the mailbox. Wrapped, it only says who it is from; opening it is what puts it in the chest. */
export function GiftReader({ gift, neighbors, nowMs, pending, onOpen, onPlace, onThank, onClose }: GiftReaderProps) {
  const name = senderName(gift, neighbors);
  const { opened } = gift;
  const piece = opened && findFurniture(opened.furnitureKey);
  const open = () => {
    playSuccess();
    onOpen();
  };

  return (
    <PanelShell title={opened ? "Seu presente" : "Um presente!"} onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <p className="gm-title text-lg leading-tight wrap-anywhere">De {name}</p>
        <p className={cx("text-xs", ui.muted)}>{sentAgoText(gift.sentAt, nowMs)}</p>
        {/* The key makes what was inside pop in place of the wrapping. */}
        <div key={opened ? "opened" : "wrapped"} className="gm-pop my-3 grid size-44 place-items-center">
          <Image src={piece?.visual.sprite?.front ?? WRAPPINGS[gift.wrapping]} alt="" width={176} height={176} unoptimized className="size-44 object-contain" />
        </div>
        {piece && (
          <>
            <p className="gm-title text-2xl leading-tight">{piece.name}</p>
            <p className={cx("mt-1 text-sm", ui.muted)}>{onPlace ? "Já está no seu baú." : "Uma lembrança que só se ganha de um vizinho."}</p>
          </>
        )}
        {opened && opened.note !== "" && <p className="gm-note mt-3 w-full p-3 text-left whitespace-pre-wrap wrap-anywhere">{opened.note}</p>}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {!opened && (
          <button type="button" onClick={open} disabled={pending} autoFocus className={cx(ui.button, ui.primary, "flex-1")}>
            Abrir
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
