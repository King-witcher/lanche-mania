import type { SectionGroup } from "../panels/shop/sections";
import { cx } from "../theme";
import { CornerButton } from "./corner-button";

/** The way straight to what is on sale for a limited time, only while there is an event. */
export function EventButton({ events, onOpen }: { events: SectionGroup; onOpen: () => void }) {
  return (
    <CornerButton
      side="right"
      label={events.label}
      title={`${events.label}: ${events.note}`}
      action="Abrir na loja"
      icon={cx("-mt-3 size-15 sm:-mt-4 sm:size-19", events.icon)}
      medal="bg-[#d9534f]"
      onOpen={onOpen}
    />
  );
}
