import { cx } from "../theme";
import { LockBadge } from "./lock-badge";
import type { UnlockTile } from "./unlock-tiles";

/** One row, however much was unlocked: the rest becomes a "+N" and waits in the menu or the shop. */
const MAX_TILES = 3;

type UnlockRowProps = {
  title: string;
  tiles: UnlockTile[];
  linkLabel?: string;
  onLink?: () => void;
  /** Every tile, in as many rows as it takes, instead of the "+N". */
  showAll?: boolean;
  /** Still to be unlocked: the art goes gray, with a padlock. */
  locked?: boolean;
};

export function UnlockRow({ title, tiles, linkLabel, onLink, showAll = false, locked = false }: UnlockRowProps) {
  if (tiles.length === 0) return null;
  const shown = !showAll && tiles.length > MAX_TILES ? tiles.slice(0, MAX_TILES - 1) : tiles;
  const hidden = tiles.length - shown.length;

  return (
    <section className="mt-4">
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <h3 className="gm-title text-lg leading-tight">{title}</h3>
        {onLink && (
          <button type="button" onClick={onLink} className="gm-title cursor-pointer text-sm text-[#1f7a55] underline underline-offset-2">
            {linkLabel}
          </button>
        )}
      </div>
      <ul className={showAll ? "grid grid-cols-3 gap-2" : "flex justify-center gap-2"}>
        {shown.map(({ key, name, art }) => (
          <li key={key} className={cx("gm-slot relative flex flex-col items-center p-2 text-center", !showAll && "max-w-40 flex-1")}>
            <span className={cx("grid h-20 place-items-center", locked && "opacity-80 grayscale")}>{art}</span>
            {locked && <LockBadge className="absolute top-1.5 right-1.5 size-6" />}
            <span className="mt-1 text-sm leading-tight font-bold">{name}</span>
          </li>
        ))}
        {hidden > 0 && (
          <li className="gm-slot gm-title grid max-w-40 flex-1 place-items-center p-2 text-2xl">
            <span>
              +{hidden}
              <span className="sr-only"> {hidden === 1 ? "novidade" : "novidades"}</span>
            </span>
          </li>
        )}
      </ul>
    </section>
  );
}
