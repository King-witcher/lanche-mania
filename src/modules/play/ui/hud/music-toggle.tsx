"use client";

import { MUSIC_TOGGLE_ATTR } from "../audio/use-background-music";
import { cx } from "../theme";

export function MusicToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  const label = enabled ? "Desligar música" : "Ligar música";
  return (
    <button
      type="button"
      {...{ [MUSIC_TOGGLE_ATTR]: "" }}
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className="gm-chip gm-icon-btn relative size-11 justify-center"
    >
      <span aria-hidden className={cx("gm-icon gm-icon-music size-7", !enabled && "opacity-35")} />
      {!enabled && <span aria-hidden className="absolute h-1 w-8 -rotate-45 rounded-full bg-[#d9534f]" />}
    </button>
  );
}
