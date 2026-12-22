"use client";

import { LoyaltyCard, type LoyaltyCardProps } from "@/modules/progression/client";
import { cx, ui } from "../theme";
import { PanelShell } from "./panel-shell";
import { useSelfOpenedDialog } from "./use-self-opened-dialog";

/** Opens by itself while today's stamp is waiting; the card is also in the missions panel. */
export function LoyaltyDialog({ onClose, ...card }: LoyaltyCardProps & { onClose: () => void }) {
  const { ready, close } = useSelfOpenedDialog(onClose);
  return (
    <PanelShell title="Cartão fidelidade" onClose={close}>
      <LoyaltyCard {...card} onStamp={() => ready && card.onStamp()} />
      {!card.loyalty.canStamp && (
        <button type="button" onClick={close} className={cx(ui.button, ui.primary, "mt-3 w-full py-2 text-base")}>
          Continuar
        </button>
      )}
    </PanelShell>
  );
}
