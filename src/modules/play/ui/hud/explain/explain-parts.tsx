import type { ReactNode } from "react";
import { cx, ui } from "../../theme";

export function ExplainTitle({ children }: { children: ReactNode }) {
  return <p className="gm-title mb-1 text-lg leading-tight">{children}</p>;
}

export function ExplainText({ children }: { children: ReactNode }) {
  return <p className={cx(ui.muted, "mt-1 leading-snug")}>{children}</p>;
}

type ExplainRowProps = {
  icon: ReactNode;
  /** What the icon stands for, when the text next to it does not say: read aloud and shown on hover. */
  name?: string;
  amount: string;
  value: ReactNode;
  strong?: boolean;
};

/** One factor of a number: an icon, how much of it there is and how much it weighs. */
export function ExplainRow({ icon, name, amount, value, strong }: ExplainRowProps) {
  return (
    <div
      title={name}
      className={cx("flex items-center justify-between gap-3 py-1 tabular-nums", strong && "border-t border-dashed border-[#c99a62] font-bold")}
    >
      <span className="flex items-center gap-2">
        <span aria-hidden className="flex">{icon}</span>
        {name && <span className="sr-only">{name}</span>}
        {amount}
      </span>
      <span className="shrink-0">{value}</span>
    </div>
  );
}

/** Something the player can act on right now. */
export function ExplainTip({ tone = "tip", children }: { tone?: "tip" | "warning"; children: ReactNode }) {
  return (
    <p
      className={cx(
        "mt-2 rounded-lg px-2 py-1.5 text-xs leading-snug",
        tone === "warning" ? "bg-[#fde7e4] text-[#8a2a24]" : "bg-[#e3f5ec] text-[#1f4d3d]",
      )}
    >
      {children}
    </p>
  );
}
