import { LockBadge } from "../level-up/lock-badge";
import { cx } from "../theme";
import { LETTERS_LOCKED_TEXT } from "./letter-text";

/** Takes the place of the buttons that write a letter, until the player earns them. */
export function LettersLocked({ className }: { className?: string }) {
  return (
    <p className={cx("flex items-center gap-2 text-sm font-semibold", className)}>
      <LockBadge className="size-6 shrink-0" />
      {LETTERS_LOCKED_TEXT}
    </p>
  );
}
