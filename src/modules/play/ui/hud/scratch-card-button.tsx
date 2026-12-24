import { CornerButton } from "./corner-button";

/** The scratch card of the day, always at hand; the number says today's is waiting. */
export function ScratchCardButton({ waiting, onOpen }: { waiting: boolean; onOpen: () => void }) {
  return (
    <CornerButton
      side="left"
      label="Raspadinha"
      title={waiting ? "Raspadinha: a de hoje está esperando" : "Raspadinha: amanhã tem mais"}
      action="Abrir"
      icon="gm-icon-scratch-card -mt-2 size-12 sm:size-15"
      medal="bg-[#e8743b]"
      badge={waiting ? 1 : 0}
      onOpen={onOpen}
    />
  );
}
