import { cx } from "../../theme";
import type { DecorPoints } from "./decor-points";

/** Decoration as the icon and a number; it fades when one more would not count, and the details say why. */
export function DecorValue({ points: { score, note } }: { points: DecorPoints }) {
  return (
    <span className={cx("gm-title inline-flex items-center gap-1 align-bottom tabular-nums", note && "opacity-60")}>
      <span aria-hidden className="gm-icon gm-icon-beauty size-5" />
      <span className="sr-only">Decoração: </span>
      {score}
    </span>
  );
}
