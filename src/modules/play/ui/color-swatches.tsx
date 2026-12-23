import type { Furniture, Surface } from "@/modules/catalog";
import { toCssColor } from "./scene/colors";

type ColorSwatchesProps<Piece> = {
  /** The same piece in each color. */
  pieces: readonly Piece[];
  current: string;
  /** For screen readers: what gets the color. */
  label: string;
  onChoose: (piece: Piece) => void;
};

/** One dot for each color a piece comes in. */
export function ColorSwatches<Piece extends Furniture | Surface>({ pieces, current, label, onChoose }: ColorSwatchesProps<Piece>) {
  return (
    <div role="group" aria-label={`Cor: ${label}`} className="flex flex-wrap justify-center gap-0.5">
      {pieces.map((piece) => (
        <button
          key={piece.key}
          type="button"
          aria-pressed={piece.key === current}
          aria-label={piece.color?.name}
          title={piece.color?.name}
          onClick={() => onChoose(piece)}
          className="gm-swatch"
        >
          <span style={{ backgroundColor: toCssColor(piece.color?.swatch ?? 0) }} />
        </button>
      ))}
    </div>
  );
}
