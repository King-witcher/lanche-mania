import type { ColorKey, ColorOption } from "../types";

/** What a piece looks like in another color; the key goes at the end of the key of the piece, and is persisted. */
type OtherColor<Visual> = ColorOption & { key: ColorKey; visual: Visual };

/**
 * The same piece in its other colors. The shop sells one card, and the price, the level and the score are
 * those of the piece: color is only taste.
 */
export function otherColors<Piece extends { key: string; visual: unknown }>(
  piece: Piece,
  colors: readonly OtherColor<Piece["visual"]>[],
): Piece[] {
  return colors.map(({ key, name, swatch, visual }) => ({
    ...piece,
    key: `${piece.key}_${key}`,
    color: { modelKey: piece.key, name, swatch },
    visual,
  }));
}
