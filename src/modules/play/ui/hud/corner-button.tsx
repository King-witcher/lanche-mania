import type { ReactNode } from "react";
import { cx } from "../theme";

type CornerButtonProps = {
  label: string;
  /** What it is and what the click does, for the tooltip and screen readers. */
  title: string;
  action: string;
  /** Classes of the symbol: which one, its size and place on the medal. */
  icon: string;
  /** Background of the medal. */
  medal: string;
  /** Something is waiting there. */
  badge?: number;
  onOpen: () => void;
};

/**
 * Holds the buttons of a corner of the screen, one above the other; side by side on a phone lying down,
 * which has no height for two. On phones the toolbar takes the whole width, so they stand right above it.
 */
export function HudCorner({ side, children }: { side: "left" | "right"; children: ReactNode }) {
  return (
    <div
      className={cx(
        "absolute bottom-full mb-1 flex flex-col items-center gap-2 max-lg:landscape:flex-row lg:bottom-4 lg:mb-0",
        side === "left"
          ? // Lying down, a wide phone has room beside the toolbar, and none under the mission card.
            "left-3 min-[800px]:landscape:bottom-4 min-[800px]:landscape:mb-0 lg:left-5"
          : "right-3 lg:right-5",
      )}
    >
      {children}
    </div>
  );
}

/** A symbol and its name, inside a `HudCorner`. The medal sets it apart from the city behind. */
export function CornerButton({ label, title, action, icon, medal, badge = 0, onOpen }: CornerButtonProps) {
  return (
    <button
      type="button"
      data-hud
      onClick={onOpen}
      aria-label={`${title}. ${action}`}
      title={title}
      className="gm-icon-btn pointer-events-auto relative flex flex-col items-center rounded-2xl"
    >
      <span
        aria-hidden
        className={cx(
          "grid size-16 place-items-center rounded-full border-3 border-[#3b2414] shadow-[inset_0_0_0_3px_#f8c945,0_3px_0_rgb(59_36_20/0.35)] sm:size-20",
          medal,
        )}
      >
        <span className={cx("gm-icon", icon)} />
      </span>
      <span aria-hidden className="gm-title gm-outlined -mt-3 text-lg leading-tight sm:text-xl">
        {label}
      </span>
      {badge > 0 && (
        <span
          aria-hidden
          className="absolute -top-1 right-0 grid size-6 place-items-center rounded-full border-2 border-[#3b2414] bg-[#d9534f] text-sm leading-none font-bold text-white"
        >
          {badge}
        </span>
      )}
    </button>
  );
}
