"use client";

import { type ReactNode, useId } from "react";
import { Tip } from "@/shared/tip/tip";
import { useTip } from "@/shared/tip/use-tip";

type BoardCardProps = {
  name: string;
  details: ReactNode;
  /** The current mission asks for it. */
  wanted?: boolean;
  children: ReactNode;
};

/** A card of the shop board. Only what helps to choose is on it: the rest shows on hover, or by the "i" button. */
export function BoardCard({ name, details, wanted, children }: BoardCardProps) {
  const { tip, peek, unpeek, togglePin, close } = useTip();
  const tipId = useId();
  const item = { key: name };

  return (
    <li
      data-wanted={wanted || undefined}
      className="gm-board-card relative flex flex-col items-center p-3 text-center"
      onPointerEnter={(event) => event.pointerType === "mouse" && peek(item, event.currentTarget, "hover")}
      onPointerLeave={unpeek}
    >
      {children}
      <button
        type="button"
        data-tip-toggle
        aria-label={`Detalhes de ${name}`}
        aria-expanded={tip?.pinned ?? false}
        aria-controls={tip ? tipId : undefined}
        onClick={(event) => togglePin(item, event.currentTarget.closest("li")!)}
        className="gm-info absolute top-0 right-0"
      >
        <span aria-hidden>i</span>
      </button>
      {tip && (
        <Tip id={tipId} anchor={tip.anchor} pinned={tip.pinned} className="w-60 text-left" onClose={close}>
          <p className="gm-title text-base leading-tight">{name}</p>
          <div className="mt-1 flex flex-col gap-0.5">{details}</div>
        </Tip>
      )}
    </li>
  );
}
