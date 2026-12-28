"use client";

import { LoyaltyCard, type LoyaltyCardProps } from "@/modules/progression/client";
import { cx, ui } from "../theme";
import { PanelShell } from "../kit/panel-shell";
import { useSelfOpenedDialog } from "../kit/use-self-opened-dialog";

/** Opens by itself while today's place is waiting to be scratched, and from its button in the corner; after that, from the missions. */
export function LoyaltyDialog({ onClose, ...card }: LoyaltyCardProps & { onClose: () => void }) {
  const { ready, close } = useSelfOpenedDialog(onClose);
  return (
    <PanelShell title="Raspadinha" onClose={close}>
      <LoyaltyCard {...card} disabled={card.disabled || !ready} />
      {!card.loyalty.canStamp && (
        <button type="button" onClick={close} className={cx(ui.button, ui.primary, "mt-3 w-full py-2 text-base")}>
          Continuar
        </button>
      )}
    </PanelShell>
  );
}
