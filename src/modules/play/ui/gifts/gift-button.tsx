import type { GiftView } from "@/modules/social/client";
import type { NeighborView } from "../../application/contracts/snapshot";
import { CornerButton } from "../hud/corner-button";
import { cx } from "../theme";
import { giverText, WRAPPING_ICONS } from "./gift-text";

type GiftButtonProps = {
  /** At least one. */
  wrapped: readonly GiftView[];
  neighbors: readonly NeighborView[];
  onOpen: (giftId: string) => void;
};

/** The way straight to a present still wrapped, in its own wrapping. Gone once they are all open. */
export function GiftButton({ wrapped, neighbors, onOpen }: GiftButtonProps) {
  const [next] = wrapped;
  return (
    <CornerButton
      label="Presente"
      title={wrapped.length > 1 ? `${wrapped.length} presentes para você` : `Um presente para você: ${giverText(next, neighbors)}`}
      action="Abrir"
      icon={cx("gm-gift-wiggle -mt-2 size-11 sm:size-14", WRAPPING_ICONS[next.wrapping])}
      medal="bg-[#7fb8d6]"
      badge={wrapped.length > 1 ? wrapped.length : 0}
      onOpen={() => onOpen(next.id)}
    />
  );
}
