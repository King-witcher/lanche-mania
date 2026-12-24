import { cx } from "../theme";

type CornerButtonProps = {
  side: "left" | "right";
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
 * A symbol and its name in a corner of the screen. The medal sets it apart from the city behind. On
 * phones the toolbar takes the whole width, so it stands right above it.
 */
export function CornerButton({ side, label, title, action, icon, medal, badge = 0, onOpen }: CornerButtonProps) {
  return (
    <button
      type="button"
      data-hud
      onClick={onOpen}
      aria-label={`${title}. ${action}`}
      title={title}
      className={cx(
        "gm-icon-btn pointer-events-auto absolute bottom-full mb-1 flex flex-col items-center rounded-2xl lg:bottom-4 lg:mb-0",
        side === "left" ? "left-3 lg:left-5" : "right-3 lg:right-5",
      )}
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
