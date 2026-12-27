"use client";

import type { GameSnapshot } from "../../application/contracts/snapshot";
import { PriceTags } from "../kit/currency";
import { expansionOffer } from "../state/expansion-offer";
import { cx, ui } from "../theme";
import { DialogCard, Modal } from "../kit/panel-shell";
import { missingText } from "../kit/afford";

type ExpansionDialogProps = {
  snapshot: GameSnapshot;
  pending: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/** Confirms the expansion offered beside the room (GDD §8). */
export function ExpansionDialog({ snapshot, pending, onConfirm, onClose }: ExpansionDialogProps) {
  const offer = expansionOffer(snapshot);
  if (!offer) return null;
  const { size } = snapshot.cafe;

  return (
    <Modal title="Ampliar a lanchonete" onClose={onClose}>
      <DialogCard title="Ampliar" onClose={onClose}>
        <span aria-hidden className="gm-icon gm-icon-expansion mx-auto block size-24" />
        <p className="gm-title mt-2 text-center text-xl tabular-nums">
          {size}×{size} <span aria-hidden>→</span>
          <span className="sr-only">para</span> {offer.size}×{offer.size}
        </p>
        <p className="mt-1 text-center text-sm">A sala cresce nos dois lados da frente, e os móveis ficam onde estão.</p>
        {!offer.affordable && (
          <p className="mt-2 text-center text-sm font-semibold text-[#8a2a24]">{missingText(snapshot.wallet, offer.prices)}</p>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={cx(ui.button, ui.wood)}>
            Agora não
          </button>
          <button type="button" onClick={onConfirm} disabled={pending || !offer.affordable} className={cx(ui.button, ui.gold)}>
            Ampliar <PriceTags prices={offer.prices} />
          </button>
        </div>
      </DialogCard>
    </Modal>
  );
}
