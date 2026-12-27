"use client";

import { findMission } from "@/modules/catalog";
import { MissionReward, type MissionView } from "@/modules/progression/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { cx, ui } from "../theme";
import type { Guide } from "./current-guide";
import type { GuideTarget } from "./guide-types";
import type { TutorialStage } from "./tutorial";
import { useCardExpanded } from "./use-card-expanded";
import { StepText } from "./use-guide";

type MissionCardProps = {
  guide: Guide;
  snapshot: GameSnapshot;
  tutorial: TutorialStage;
  pending: boolean;
  /** Claims every completed mission. */
  onClaim: () => void;
  /** Takes the player to where the next step happens. */
  onShow: (target: GuideTarget) => void;
};

/** Always in sight while playing: what to do now, the other missions in progress and the rewards to claim. */
export function MissionCard({ guide, snapshot, tutorial, pending, onClaim, onShow }: MissionCardProps) {
  const { mission, view, others, claimable } = guide;
  const [expanded, setExpanded] = useCardExpanded();
  const { target } = guide.step;
  const claimButton = claimable.length > 0 && (
    <button type="button" onClick={onClaim} disabled={pending} className={cx(ui.button, ui.gold)}>
      {claimable.length > 1 ? "Resgatar tudo" : "Resgatar"}
    </button>
  );

  return (
    <section
      aria-label="Missão atual"
      data-hud
      className={cx(ui.panel, "gm-frame-thin pointer-events-auto px-1 max-w-[calc(100vw-1rem)]", expanded ? "w-60 sm:w-72" : "w-52")}
    >
      {claimButton && !view.completed && (
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-sm font-bold">{claimableText(claimable)}</span>
          {claimButton}
        </div>
      )}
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
            <span className="gm-bar-fill gm-bar-fill-mint" style={{ width: `${Math.min(1, view.progress / view.target) * 100}%` }} />
          </span>
          <p className="mt-1.5 text-sm leading-snug font-semibold tabular-nums">
            <StepText snapshot={snapshot} tutorial={tutorial} />
          </p>
          <p className={cx(ui.muted, "mt-1 hidden text-xs leading-snug sm:block")}>{mission.tip}</p>
          <div className="mt-1.5 flex min-h-9 items-center justify-between gap-2">
            <MissionReward reward={mission.reward} />
            {view.completed
              ? claimButton
              : target && (
                  <button type="button" onClick={() => onShow(target)} className={cx(ui.button, ui.mint)}>
                    Mostrar
                  </button>
                )}
          </div>
          {others.length > 0 && <OtherMissions missions={others} />}
        </>
      ) : (
        view.completed && <div className="mt-1 flex justify-end">{claimButton}</div>
      )}
    </section>
  );
}

function claimableText(claimable: MissionView[]): string {
  if (claimable.length > 1) return `${claimable.length} concluídas`;
  return `${findMission(claimable[0].key)?.title ?? "Missão"}: feita!`;
}

function OtherMissions({ missions }: { missions: MissionView[] }) {
  return (
    <ul aria-label="Outras missões" className="mt-1.5 border-t-2 border-[#4a2e1b]/15 pt-1 text-sm">
      {missions.map(({ key, progress, target }) => (
        <li key={key} className="flex justify-between gap-2">
          <span className="min-w-0 truncate">{findMission(key)?.title}</span>
          <span className="shrink-0 font-bold tabular-nums">
            {progress}/{target}
          </span>
        </li>
      ))}
    </ul>
  );
}
