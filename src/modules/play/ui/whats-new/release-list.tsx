import type { Ref } from "react";
import type { Release } from "@/modules/catalog";
import { cx, ui } from "../theme";
import { formatDay } from "./format-day";

type ReleaseListProps = {
  releases: readonly Release[];
  /** Versions the player has not seen yet. */
  unseen: ReadonlySet<number>;
  /** The version the player has just come back from, and where to put its row. */
  lastRead?: number;
  lastReadRow: Ref<HTMLButtonElement>;
  onOpen: (release: Release) => void;
};

/** One row per version, with the title and the day, to choose one to read. */
export function ReleaseList({ releases, unseen, lastRead, lastReadRow, onOpen }: ReleaseListProps) {
  return (
    <section>
      <h3 className="gm-title mb-3 text-center text-2xl leading-tight">Versões anteriores</h3>
      <ul className="flex flex-col gap-2">
        {releases.map((release) => (
          <li key={release.version}>
            <button
              ref={release.version === lastRead ? lastReadRow : undefined}
              type="button"
              onClick={() => onOpen(release)}
              className="gm-slot gm-pick flex w-full items-center gap-2 px-3 py-2 text-left"
            >
              <span className="gm-title min-w-0 flex-1 leading-tight">{release.title}</span>
              {unseen.has(release.version) && <span className="gm-tag gm-tag-new shrink-0">Nova</span>}
              <span className={cx(ui.muted, "shrink-0 text-sm font-semibold")}>{formatDay(release.date)}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
