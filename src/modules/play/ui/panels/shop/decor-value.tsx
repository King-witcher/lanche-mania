import { cx } from "../../theme";
import type { DecorPoints } from "./decor-points";

/**
 * Decoration as the icon and a number. That some kinds count by the average is said by the section and by the details.
 * The clock tells the pieces of an event: that score ends with it. It fades when one more would not count, and the details say why.
 */
export function DecorValue({ points: { score, note, event } }: { points: DecorPoints }) {
  return (
    <span className={cx("gm-title inline-flex items-center gap-1 align-bottom tabular-nums", note && "opacity-60")}>
      <span aria-hidden className="gm-icon gm-icon-beauty size-5" />
      <span className="sr-only">Decoração: </span>
      {score}
      {event && <span aria-hidden className="gm-icon gm-icon-clock size-5" />}
    </span>
  );
}
