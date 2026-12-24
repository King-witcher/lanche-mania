import { type Furniture, findRecipe, priceAt, type Surface, styleLine } from "@/modules/catalog";
import { PriceTag } from "../hud/currency";
import { cx, ui } from "../theme";

type PieceCardProps = {
  piece: Furniture | Surface;
  /** What it is cooking or serving. */
  recipeKey?: string | null;
  /** Of whoever is looking. */
  playerLevel: number;
};

/** A piece of a resident's room, with what it takes to have one like it. */
export function PieceCard({ piece, recipeKey, playerLevel }: PieceCardProps) {
  const dish = recipeKey ? findRecipe(recipeKey)?.name : undefined;
  const origin = [piece.color?.name, piece.line && styleLine(piece.line).name].filter(Boolean).join(" · ");
  return (
    <>
      <p className="gm-title text-base leading-tight">{piece.name}</p>
      {origin && <p className={ui.muted}>{origin}</p>}
      <p className="font-semibold tabular-nums">
        {piece.unlockLevel > playerLevel && <>Nível {piece.unlockLevel} · </>}
        <PriceTag {...priceAt(piece, playerLevel)} />
      </p>
      {dish && <p className={cx("text-xs", ui.muted)}>Com {dish}</p>}
    </>
  );
}
