import Image from "next/image";
import type { Ref } from "react";
import { LockBadge } from "../../level-up/lock-badge";
import { cx } from "../../theme";
import type { LineSummary } from "./line-shelf";
import { NewTag } from "./shop-card";

type LineCardProps = {
  summary: LineSummary;
  /** The level the player is at brought something to it. */
  isNew: boolean;
  /** Its first piece is still to come: it does not open. */
  locked: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  onOpen: () => void;
};

/** A collection in the gallery: a photo pinned to the wall of the shop, not one more product. */
export function LineCard({ summary: { line, owned, total, firstLevel }, isNew, locked, buttonRef, onOpen }: LineCardProps) {
  return (
    <li className="gm-pinned">
      <button
        ref={buttonRef}
        type="button"
        disabled={locked}
        onClick={onOpen}
        className="gm-pinned-paper flex h-full w-full flex-col text-left"
      >
        <span className="gm-pinned-photo relative block">
          <Image
            src={line.photo}
            alt=""
            width={720}
            height={480}
            unoptimized
            className={cx("aspect-3/2 w-full object-cover", locked && "opacity-55 grayscale")}
          />
          {locked && <LockBadge className="absolute inset-0 m-auto size-12" />}
          {isNew && <NewTag className="absolute top-1.5 left-1.5" />}
        </span>
        <span className="block px-1 pt-1.5">
          <span className="gm-title block text-lg leading-tight">{shortName(line.name)}</span>
          {locked ? (
            <span className="block text-sm font-semibold">Libera no nível {firstLevel}</span>
          ) : (
            <>
              <span className="block text-sm text-[#4a2e1b]/80">Nível {firstLevel}</span>
              <LineCount owned={owned} total={total} className="block" />
            </>
          )}
        </span>
      </button>
    </li>
  );
}

export function LineCount({ owned, total, className }: { owned: number; total: number; className?: string }) {
  const complete = owned === total;
  return (
    <span className={cx("text-sm font-semibold", complete && "text-[#1f7a55]", className)}>
      {complete ? `Completa: ${total} peças` : owned > 0 ? `${owned} de ${total} peças` : `${total} peças`}
    </span>
  );
}

/** Inside "Coleções" there is no need to repeat the word. */
export const shortName = (name: string) => name.replace("Coleção ", "");
