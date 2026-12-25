import { formatSigned } from "../../format";
import { cx } from "../../theme";
import type { DecorGain } from "./decor-gain";

/** What a piece is worth in decoration: on every card, and faded where one more would not count. */
export function DecorValue({ gain: { points, isFull } }: { gain: DecorGain }) {
  return <DecorPoints isFaded={isFull}>{points}</DecorPoints>;
}

/** What a change adds to the decoration of the room, or takes from it. Nothing at all when it changes nothing. */
export function DecorChange({ points }: { points: number }) {
  return points === 0 ? null : <DecorPoints>{formatSigned(points)}</DecorPoints>;
}

function DecorPoints({ isFaded = false, children }: { isFaded?: boolean; children: number | string }) {
  return (
    <span className={cx("gm-title inline-flex items-center gap-1 align-bottom tabular-nums", isFaded && "opacity-55")}>
      <span aria-hidden className="gm-icon gm-icon-beauty size-5" />
      <span className="sr-only">Decoração: </span>
      {children}
    </span>
  );
}
