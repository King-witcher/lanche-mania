"use client";

import { type FormEvent, useState } from "react";
import { type Furniture, KEEPSAKES } from "@/modules/catalog";
import type { WalletView } from "@/modules/economy/client";
import { giftWait, LETTER_MAX_LENGTH, letterLength, type SentGift } from "@/modules/social/client";
import type { NeighborView } from "../../application/contracts/snapshot";
import type { GiftInput } from "../action-input";
import { useNowValue } from "../clock/use-clock";
import { PriceTag } from "../kit/currency";
import { newMailId } from "../letters/mail-id";
import { useDraft } from "../letters/use-draft";
import { LockBadge } from "../kit/lock-badge";
import { PanelShell } from "../kit/panel-shell";
import { canAfford, missingText } from "../kit/afford";
import { FurnitureArt } from "../kit/item-art";
import { cx, ui } from "../theme";
import { giftSentText, giftWaitText } from "./gift-text";

type GiftGiverProps = {
  to: NeighborView;
  initialNote?: string;
  sent: readonly SentGift[];
  playerLevel: number;
  wallet: WalletView;
  pending: boolean;
  /** Answers whether the server took it. */
  onSend: (gift: GiftInput) => Promise<boolean>;
  notify: (text: string) => void;
  onClose: () => void;
};

/** Chooses a keepsake for a neighbor, with a few words if the player wants. When it is not time yet, it says so first. */
export function GiftGiver({ to, initialNote = "", sent, playerLevel, wallet, pending, onSend, notify, onClose }: GiftGiverProps) {
  const [giftId] = useState(newMailId);
  const [chosen, setChosen] = useState<Furniture | null>(null);
  const [note, setNote] = useState(initialNote);
  /** Why it is not time yet; null when it is. */
  const waitText = useNowValue((nowMs) => {
    const wait = giftWait(sent, to.id, nowMs);
    return wait && giftWaitText(wait, to.displayName, nowMs);
  });
  const length = letterLength(note);
  const left = LETTER_MAX_LENGTH - length;
  const isOpen = useDraft(length === 0, onClose);
  const tooDear = chosen !== null && !canAfford(wallet, chosen.price);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!chosen || !(await onSend({ giftId, neighborId: to.id, furnitureKey: chosen.key, note }))) return;
    notify(giftSentText(chosen.key, to));
    if (isOpen.current) onClose();
  };

  return (
    <PanelShell title="Dar um presente" onClose={onClose} keepOpen={length > 0} wide>
      <p className="text-center">
        <span className="gm-title text-lg leading-tight wrap-anywhere">Para {to.displayName}</span>
        <span className={cx("block text-sm", ui.muted)}>Lembranças que não estão na loja: só se ganha de um vizinho.</span>
      </p>
      {waitText && <p className="gm-note mt-3 p-3 text-sm font-semibold">{waitText}</p>}
      <form onSubmit={send}>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {KEEPSAKES.map((piece) => (
            <li key={piece.key}>
              <KeepsakeCard
                piece={piece}
                isLocked={piece.unlockLevel > playerLevel}
                isChosen={piece.key === chosen?.key}
                onChoose={() => setChosen(piece)}
              />
            </li>
          ))}
        </ul>
        <label className="mt-3 block text-sm font-bold">
          Um recado para ir junto (se quiser)
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
            className="gm-input mt-1 w-full resize-none px-3 py-2 font-normal"
          />
        </label>
        {left < 0 && <p className="text-sm font-bold text-[#a5352b]">O recado passou {-left} letras do tamanho do papel.</p>}
        {tooDear && <p className="mt-2 text-sm font-bold text-[#a5352b]">{missingText(wallet, [chosen.price])}</p>}
        {/* Always in sight, over what scrolls behind it: the presents are many. */}
        <div className="sticky -bottom-2 -mb-2 bg-[#fdf3e0] pt-3 pb-3">
          <button
            type="submit"
            disabled={pending || !chosen || waitText !== null || left < 0 || tooDear}
            className={cx(ui.button, ui.primary, "w-full")}
          >
            {chosen ? (
              <>
                Presentear por <PriceTag {...chosen.price} />
              </>
            ) : (
              "Escolha um presente"
            )}
          </button>
        </div>
      </form>
    </PanelShell>
  );
}

type KeepsakeCardProps = { piece: Furniture; isLocked: boolean; isChosen: boolean; onChoose: () => void };

function KeepsakeCard({ piece, isLocked, isChosen, onChoose }: KeepsakeCardProps) {
  return (
    <button
      type="button"
      disabled={isLocked}
      onClick={onChoose}
      aria-pressed={isChosen}
      className={cx("gm-slot gm-pick relative flex size-full flex-col items-center p-2 text-center", isLocked && "cursor-default")}
    >
      <span className={cx("grid h-20 place-items-center [&>*]:[zoom:0.8]", isLocked && "opacity-80 grayscale")}>
        <FurnitureArt furniture={piece} />
      </span>
      {isLocked && <LockBadge className="absolute top-1.5 right-1.5 size-6" />}
      <span className="mt-1 text-sm leading-tight font-bold">{piece.name}</span>
      <span className="mt-auto pt-1 text-sm">{isLocked ? `Nível ${piece.unlockLevel}` : <PriceTag {...piece.price} />}</span>
    </button>
  );
}
