import type { ReactNode } from "react";
import { cx, ui } from "../../theme";

export function ExplainTitle({ children }: { children: ReactNode }) {
  return <p className="gm-title mb-1 text-lg leading-tight">{children}</p>;
}

export function ExplainText({ children }: { children: ReactNode }) {
  return <p className={cx(ui.muted, "mt-1 leading-snug")}>{children}</p>;
}

/** One factor of a calculation: what it is, how it is computed, the result. */
export function ExplainRow({ label, detail, value, strong }: { label: string; detail?: string; value: string; strong?: boolean }) {
  return (
    <div className={cx("flex items-baseline justify-between gap-3 py-1", strong && "border-t border-dashed border-[#c99a62] font-bold")}>
      <span>
        {label}
        {detail && <span className={cx(ui.muted, "block text-xs font-normal")}>{detail}</span>}
      </span>
      <span className="shrink-0 tabular-nums">{value}</span>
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
