/**
 * Shared class strings of the game screen. The look itself (outline, art
 * frames, colors) is the `gm-*` UI kit in `src/shared/theme/game-ui.css`.
 */
export const ui = {
  /** Wooden sign with a paper center: bars and dialogs. */
  panel: "gm-frame-wood",
  /** The same sign with a thin frame: tooltips and "how it works" cards. */
  tip: "gm-frame-wood gm-frame-thin gm-pop",
  chip: "gm-chip px-3 py-1 text-base",
  button: "gm-btn",
  primary: "gm-btn-primary",
  mint: "gm-btn-mint",
  wood: "",
  gold: "gm-btn-gold",
  danger: "gm-btn-danger",
  muted: "text-[#4a2e1b]/75",
} as const;

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");
