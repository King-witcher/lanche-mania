"use client";

import { MissionReward } from "@/modules/progression/client";
import { cx, ui } from "../theme";
import type { Guide } from "./current-guide";
import type { GuideTarget } from "./guide-types";
import { useCardExpanded } from "./use-card-expanded";

type MissionCardProps = {
  guide: Guide;
  pending: boolean;
  onClaim: (missionKey: string) => void;
  /** Takes the player to where the next step happens. */
  onShow: (target: GuideTarget) => void;
};

/** The current mission, always in sight while playing: progress, what to do now and the reward. */
export function MissionCard({ guide: { mission, view, step }, pending, onClaim, onShow }: MissionCardProps) {
  const [expanded, setExpanded] = useCardExpanded();
  const { target } = step;
  const claimButton = view.completed && (
    <button type="button" onClick={() => onClaim(mission.key)} disabled={pending} className={cx(ui.button, ui.gold)}>
      Resgatar
    </button>
  );

  return (
    <section
      aria-label="Missão atual"
      data-hud
      className={cx(ui.panel, "gm-frame-thin pointer-events-auto px-1 max-w-[calc(100vw-1rem)]", expanded ? "w-60 sm:w-72" : "w-52")}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="flex w-full cursor-pointer items-center gap-1.5 rounded-lg text-left hover:brightness-105"
      >
        <span aria-hidden className="gm-icon gm-icon-missions size-6" />
        <span className="gm-title min-w-0 flex-1 truncate leading-tight">{mission.title}</span>
        <span className="gm-title shrink-0 text-sm tabular-nums">
          {view.progress}/{view.target}
        </span>
        <span aria-hidden className={cx("shrink-0 text-xs", expanded && "rotate-180")}>
          ▼
        </span>
      </button>

      {expanded ? (
        <>
          <span className="gm-bar mt-1 h-3!">
            <span
              className="gm-bar-fill gm-bar-fill-mint"
              style={{ width: `${Math.min(1, view.progress / view.target) * 100}%` }}
            />
          </span>
          <p className="mt-1.5 text-sm leading-snug font-semibold tabular-nums">{step.text}</p>
          <p className={cx(ui.muted, "mt-1 hidden text-xs leading-snug sm:block")}>{mission.tip}</p>
          <div className="mt-1.5 flex min-h-9 items-center justify-between gap-2">
            <MissionReward reward={mission.reward} />
            {claimButton ||
              (target && (
                <button type="button" onClick={() => onShow(target)} className={cx(ui.button, ui.mint)}>
                  Mostrar
                </button>
              ))}
          </div>
        </>
      ) : (
        claimButton && <div className="mt-1 flex justify-end">{claimButton}</div>
      )}
    </section>
  );
}
