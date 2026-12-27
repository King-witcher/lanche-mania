"use client";

import { useEffect, useRef } from "react";
import { cx, ui } from "../theme";
import { LockBadge } from "../kit/lock-badge";

type LevelStripProps = {
  first: number;
  /** The next level, the only one still locked. */
  last: number;
  selected: number;
  onSelect: (level: number) => void;
};

/** The levels side by side, up to the next one. The arrows (also on the keyboard) go one by one. */
export function LevelStrip({ first, last, selected, onSelect }: LevelStripProps) {
  const selectedTab = useRef<HTMLButtonElement>(null);
  const levels = Array.from({ length: last - first + 1 }, (_, i) => first + i);

  // biome-ignore lint/correctness/useExhaustiveDependencies: `selected` is what moves the ref to another tab.
  useEffect(() => {
    selectedTab.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [selected]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
      if (step === 0) return;
      event.preventDefault();
      onSelect(Math.min(last, Math.max(first, selected + step)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [first, last, selected, onSelect]);

  return (
    <div className="flex items-center gap-1">
      <StepButton label="Nível anterior" sign="‹" disabled={selected <= first} onClick={() => onSelect(selected - 1)} />
      <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
        <div role="tablist" aria-label="Níveis" className="mx-auto flex w-max gap-1 p-1">
          {levels.map((level) => {
            const locked = level === last;
            return (
              <button
                key={level}
                ref={level === selected ? selectedTab : undefined}
                type="button"
                role="tab"
                aria-selected={level === selected}
                aria-label={`Nível ${level}${locked ? ", bloqueado" : ""}`}
                onClick={() => onSelect(level)}
                className={cx(
                  "relative cursor-pointer rounded-xl border-2 p-0.5 focus-visible:outline-3 focus-visible:outline-[#f2a541]",
                  level === selected ? "border-[#c99a62] bg-[#f3d08e]" : "border-transparent hover:bg-[#f3dfba]",
                )}
              >
                <span
                  className={cx(
                    "gm-icon gm-icon-level gm-title grid! size-11 place-items-center text-lg leading-none text-[#4a2e1b]",
                    locked && "opacity-80 grayscale",
                  )}
                >
                  {level}
                </span>
                {locked && <LockBadge className="absolute right-0 bottom-0 size-5" />}
              </button>
            );
          })}
        </div>
      </div>
      <StepButton label="Próximo nível" sign="›" disabled={selected >= last} onClick={() => onSelect(selected + 1)} />
    </div>
  );
}

function StepButton({ label, sign, disabled, onClick }: { label: string; sign: string; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={cx(ui.button, "shrink-0 text-xl!")}>
      <span aria-hidden>{sign}</span>
    </button>
  );
}
