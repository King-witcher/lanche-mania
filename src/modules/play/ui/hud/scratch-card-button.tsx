import { CornerButton } from "./corner-button";

/** The way straight to the scratch card, only while today's place is waiting. After that, the card is in the missions. */
export function ScratchCardButton({ onOpen }: { onOpen: () => void }) {
  return (
    <CornerButton
      label="Raspadinha"
      title="Raspadinha: a de hoje está esperando"
      action="Abrir"
      icon="gm-icon-scratch-card -mt-2 size-12 sm:size-15"
      medal="bg-[#e8743b]"
      onOpen={onOpen}
    />
  );
}
