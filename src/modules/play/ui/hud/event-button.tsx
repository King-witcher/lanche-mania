import type { SectionGroup } from "../panels/shop/sections";
import { cx } from "../theme";

/**
 * The way straight to what is on sale for a limited time: its symbol and its name in the corner, only while there is an
 * event. The medal sets it apart from the city behind: a Christmas tree alone looked like one more tree of the park. On
 * phones the toolbar takes the whole width, so it stands right above it.
 */
export function EventButton({ events, onOpen }: { events: SectionGroup; onOpen: () => void }) {
  const label = `${events.label}: ${events.note}`;
  return (
    <button
      type="button"
      data-hud
      onClick={onOpen}
      aria-label={`${label}. Abrir na loja`}
      title={label}
      className="gm-icon-btn pointer-events-auto absolute right-3 bottom-full mb-1 flex flex-col items-center rounded-2xl lg:right-5 lg:bottom-4 lg:mb-0"
    >
      <span
        aria-hidden
        className="grid size-16 place-items-center rounded-full border-3 border-[#3b2414] bg-[#d9534f] shadow-[inset_0_0_0_3px_#f8c945,0_3px_0_rgb(59_36_20/0.35)] sm:size-20"
      >
        <span className={cx("gm-icon -mt-3 size-15 sm:-mt-4 sm:size-19", events.icon)} />
      </span>
      <span aria-hidden className="gm-title gm-outlined -mt-3 text-lg leading-tight sm:text-xl">
        {events.label}
      </span>
    </button>
  );
}
