import { cx } from "../../theme";
import type { DecorPoints } from "./decor-points";

/** Decoration as the icon and a number; `note` turns up in the details. */
export function DecorValue({ points: { text, note } }: { points: DecorPoints }) {
  return (
    <span className={cx("gm-title inline-flex items-center gap-1 align-bottom tabular-nums", note && "opacity-60")}>
      <span aria-hidden className="gm-icon gm-icon-beauty size-5" />
      <span className="sr-only">Decoração: </span>
      {text}
    </span>
  );
}
