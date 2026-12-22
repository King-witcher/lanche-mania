"use client";

import { MUSIC_TOGGLE_ATTR } from "../audio/use-background-music";
import { cx, ui } from "../theme";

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
      className={cx(ui.chip, "cursor-pointer hover:bg-[#f1e2cc]", !enabled && "line-through opacity-60")}
    >
      ♫ Música
    </button>
  );
}
