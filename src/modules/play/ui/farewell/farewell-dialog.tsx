"use client";

import type { GameSnapshot } from "../../application/contracts/snapshot";
import { DialogCard, Modal } from "../kit/panel-shell";
import { Portrait } from "../kit/portrait";
import { useSelfOpenedDialog } from "../kit/use-self-opened-dialog";
import { KitchenTimesList } from "../kitchen-times/kitchen-times-list";
import { artOf, waiterCharacter } from "../scene/actor-art";
import { cx, ui } from "../theme";
import type { Farewell } from "./farewell";

const TITLE = "Tudo no fogo!";

type FarewellDialogProps = { farewell: Farewell; waiters: GameSnapshot["dining"]["waiters"]; onClose: () => void };

/** Every stove is busy: a waiter tells the player that they may go, and when it is worth coming back. */
export function FarewellDialog({ farewell: { times, foodLasts }, waiters, onClose }: FarewellDialogProps) {
  const { close } = useSelfOpenedDialog(onClose);
  return (
    <Modal title={TITLE} onClose={close} centered>
      <DialogCard title={TITLE} onClose={close}>
        <div className="flex flex-col items-center text-center">
          {waiters.length > 0 && <Portrait art={artOf(waiterCharacter(waiters[0].name))} big />}
          <p className="gm-title mt-1 text-xl leading-tight">Pode descansar!</p>
          <p>{foodLasts ? "A gente cuida do salão." : "Já tem mais comida no fogo."}</p>
        </div>
        <div className="gm-slot mt-3 px-3 py-2">
          <KitchenTimesList times={times} />
        </div>
        <button type="button" onClick={close} autoFocus className={cx(ui.button, ui.primary, "mt-4 w-full py-2 text-base")}>
          Até logo!
        </button>
      </DialogCard>
    </Modal>
  );
}
