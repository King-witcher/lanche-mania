import { cx } from "../theme";

/** Padlock over what the player still has to earn. The text beside it says so too. */
export function LockBadge({ className }: { className?: string }) {
  return <span aria-hidden className={cx("gm-icon gm-icon-lock", className)} />;
}
