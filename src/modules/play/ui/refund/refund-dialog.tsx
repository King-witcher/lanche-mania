"use client";

import { PriceTag } from "../hud/currency";
import { DialogCard, Modal } from "../panels/panel-shell";
import { useSelfOpenedDialog } from "../panels/use-self-opened-dialog";
import { cx, ui } from "../theme";

/** Opens by itself, once, after a migration gives coins back. The reason is the one of the last refund: write the new one here with the next. */
export function RefundDialog({ amount, onClose }: { amount: number; onClose: () => void }) {
  const { close } = useSelfOpenedDialog(onClose);
  return (
    <Modal title="Moedas de volta" onClose={close}>
      <DialogCard title="Moedas de volta" onClose={close}>
        <div className="text-center">
          <p>As peças de Natal agora custam o mesmo em qualquer nível. Você tinha pagado mais, então devolvemos a diferença:</p>
          <p className="my-3 text-2xl">
            <PriceTag currency="coins" amount={amount} />
          </p>
          <p className="text-sm">As moedas já estão com você, e as peças continuam suas.</p>
        </div>
        <button type="button" onClick={close} autoFocus className={cx(ui.button, ui.primary, "mt-4 w-full py-2 text-base")}>
          Continuar
        </button>
      </DialogCard>
    </Modal>
  );
}
