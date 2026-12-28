import { cx, ui } from "../theme";

/** The scratch card among the goals: from here it can be seen again once today's place is scratched and its button has left the corner. */
export function ScratchCardRow({ waiting, onOpen }: { waiting: boolean; onOpen: () => void }) {
  return (
    <div className="gm-slot mt-3 flex items-center gap-3 px-3 py-2 first:mt-0">
      <span aria-hidden className="gm-icon gm-icon-scratch-card size-10 shrink-0" />
      <div className="min-w-0 flex-1 leading-tight">
        <p className="gm-title">Raspadinha</p>
        <p className={cx("text-sm", ui.muted)}>{waiting ? "A de hoje está esperando." : "Amanhã tem mais."}</p>
      </div>
      <button type="button" onClick={onOpen} className={cx(ui.button, waiting && ui.gold, "shrink-0")}>
        {waiting ? "Raspar" : "Ver cartão"}
      </button>
    </div>
  );
}
