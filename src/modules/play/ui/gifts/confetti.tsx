import type { CSSProperties } from "react";

const COLORS = ["#ef5350", "#f8c945", "#4fb99f", "#7fb8d6", "#f49ab5"];
const PIECES = 26;
/** Turns between a piece and the next: the golden angle spreads them with no visible order. */
const GOLDEN_ANGLE = 2.4;

/** Where each piece flies to: `x` as a share of the width around it, `y` in px. Always the same, so that rendering stays pure. */
const FLIGHTS = Array.from({ length: PIECES }, (_, i) => {
  const reach = 0.55 + 0.45 * ((i * 7) % 10) * 0.1;
  return {
    x: Math.cos(i * GOLDEN_ANGLE) * 42 * reach,
    y: Math.sin(i * GOLDEN_ANGLE) * 105 * reach - 25,
    turn: (i % 2 === 0 ? 1 : -1) * (200 + ((i * 53) % 260)),
    color: COLORS[i % COLORS.length],
  };
});

/** Bursts once from the middle of whatever holds it (`gm-gift-stage`), and is gone. */
export function Confetti() {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      {FLIGHTS.map(({ x, y, turn, color }) => (
        <span
          key={turn * x}
          className="gm-confetti"
          style={{ "--fly-x": `${x}cqw`, "--fly-y": `${y}px`, "--fly-turn": `${turn}deg`, background: color } as CSSProperties}
        />
      ))}
    </span>
  );
}
