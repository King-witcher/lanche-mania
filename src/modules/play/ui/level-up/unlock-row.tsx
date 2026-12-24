import { cx } from "../theme";
import { LockBadge } from "./lock-badge";
import type { UnlockTile } from "./unlock-tiles";

type UnlockRowProps = {
  title: string;
  tiles: UnlockTile[];
  linkLabel?: string;
  onLink?: () => void;
  /** An incomplete row stays in the middle. */
  centered?: boolean;
  /** Still to be unlocked: the art goes gray, with a padlock. */
  locked?: boolean;
};

/** Everything unlocked, each with its own picture, three to a row. */
export function UnlockRow({ title, tiles, linkLabel, onLink, centered = false, locked = false }: UnlockRowProps) {
  if (tiles.length === 0) return null;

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
      <ul className={centered ? "flex flex-wrap justify-center gap-2" : "grid grid-cols-3 gap-2"}>
        {tiles.map(({ key, name, art }) => (
          <li
            key={key}
            className={cx("gm-slot relative flex flex-col items-center p-2 text-center", centered && "w-[calc((100%-1rem)/3)]")}
          >
            <span className={cx("grid h-20 place-items-center", locked && "opacity-80 grayscale")}>{art}</span>
            {locked && <LockBadge className="absolute top-1.5 right-1.5 size-6" />}
            <span className="mt-1 text-sm leading-tight font-bold">{name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
