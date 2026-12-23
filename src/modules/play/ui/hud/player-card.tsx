"use client";

import { cafeTitle } from "../../application/cafe-title";
import type { PlayerView } from "../../application/snapshot";
import { avatarArt } from "../scene/actor-art";
import { cx, ui } from "../theme";
import { Portrait } from "./portrait";

/** The café's sign on the HUD: its name, its owner's and their avatar. Clicking opens the profile. */
export function PlayerCard({ player, onOpen }: { player: PlayerView; onOpen: () => void }) {
  return (
    <button
      type="button"
      data-hud
      onClick={onOpen}
      title="Mudar nomes e avatar"
      className={cx(ui.panel, "gm-frame-thin pointer-events-auto flex min-w-0 cursor-pointer items-center gap-2 self-stretch px-1 text-left hover:brightness-105 max-sm:basis-[calc(100%-7.25rem)]")}
    >
      <Portrait art={avatarArt(player.avatarKey)} />
      <span className="flex min-w-0 flex-col leading-tight sm:max-w-56">
        <span className="gm-title truncate text-lg text-[#b0502c]">{cafeTitle(player)}</span>
        <span className={cx("truncate text-xs font-semibold", ui.muted)}>{player.displayName}</span>
      </span>
    </button>
  );
}
