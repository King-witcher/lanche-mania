type Box = { left: number; right: number; top: number; bottom: number };
type Size = { width: number; height: number };

const GAP = 8;
/** Least distance to the edge of the screen. */
const EDGE = 8;

/** Beside the card when there is room; on phones, below or above it. Never off the screen. */
export function placeTip(card: Box, tip: Size, viewport: Size): { left: number; top: number } {
  const clamp = (value: number, max: number) => Math.max(EDGE, Math.min(value, max - EDGE));
  const clampLeft = (left: number) => clamp(left, viewport.width - tip.width);
  const clampTop = (top: number) => clamp(top, viewport.height - tip.height);

  const toRight = card.right + GAP;
  const toLeft = card.left - GAP - tip.width;
  if (toRight === clampLeft(toRight)) return { left: toRight, top: clampTop(card.top) };
  if (toLeft === clampLeft(toLeft)) return { left: toLeft, top: clampTop(card.top) };

  const below = card.bottom + GAP;
  const above = card.top - GAP - tip.height;
  return {
    left: clampLeft((card.left + card.right - tip.width) / 2),
    top: below === clampTop(below) ? below : clampTop(above),
  };
}
