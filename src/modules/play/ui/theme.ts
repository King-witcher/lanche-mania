/**
 * Shared Tailwind class strings of the game screen: cream panels, terracotta
 * actions, wood text and mint accents.
 */
export const ui = {
  panel: "rounded-2xl bg-[#fffaf2] text-[#4a2e1b] shadow-xl ring-1 ring-[#8a5a33]/15",
  chip: "rounded-full bg-[#fffaf2]/95 px-3 py-1 text-sm font-semibold text-[#4a2e1b] shadow ring-1 ring-[#8a5a33]/15",
  button:
    "rounded-xl px-3 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
  primary: "bg-[#c8603a] text-white enabled:hover:bg-[#b0532f]",
  mint: "bg-[#bfe8d6] text-[#1f4d3d] enabled:hover:bg-[#a6dcc5]",
  wood: "bg-[#f1e2cc] text-[#4a2e1b] enabled:hover:bg-[#e8d3b4]",
  danger: "bg-[#d9534f] text-white enabled:hover:bg-[#c2403c]",
  muted: "text-[#4a2e1b]/70",
} as const;

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(" ");
