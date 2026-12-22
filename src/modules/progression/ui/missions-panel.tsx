"use client";

import { findMission, type Mission } from "@/modules/catalog";
import type { MissionView } from "../application/views";
import { MissionReward } from "./mission-reward";

export type MissionsPanelProps = {
  missions: MissionView[];
  onClaim: (missionKey: string) => void;
  onClaimAll: () => void;
  /** A claim is in flight: disables the buttons. */
  claiming: boolean;
};

/** Rewards to claim first, then the missions in progress. */
export function MissionsPanel({ missions, onClaim, onClaimAll, claiming }: MissionsPanelProps) {
  if (missions.length === 0) {
    return <p className="text-sm text-[#4a2e1b]/75">Você já fez todas as missões.</p>;
  }
  const completed = missions.filter((view) => view.completed);
  const inProgress = missions.filter((view) => !view.completed);
  return (
    <>
      {completed.length > 1 && (
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="gm-title">{completed.length} missões concluídas</p>
          <button type="button" onClick={onClaimAll} disabled={claiming} className="gm-btn gm-btn-gold">
            Resgatar tudo
          </button>
        </div>
      )}
      <ul className="flex flex-col gap-2">
        {[...completed, ...inProgress].map((view) => {
          const mission = findMission(view.key);
          if (!mission) return null;
          return (
            <MissionItem
              key={view.key}
              view={view}
              mission={mission}
              claiming={claiming}
              onClaim={() => onClaim(view.key)}
            />
          );
        })}
      </ul>
    </>
  );
}

type MissionItemProps = {
  view: MissionView;
  mission: Mission;
  claiming: boolean;
  onClaim: () => void;
};

function MissionItem({ view, mission, claiming, onClaim }: MissionItemProps) {
  const done = view.completed && !view.claimed;
  return (
    <li className="gm-slot p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="gm-title leading-tight">{mission.title}</p>
          <p className="text-sm text-[#4a2e1b]/75">{mission.description}</p>
        </div>
        <span className="gm-title shrink-0 text-sm tabular-nums">
          {view.progress}/{view.target}
        </span>
      </div>
      <span className="gm-bar mt-2">
        <span
          className="gm-bar-fill gm-bar-fill-mint"
          style={{ width: `${Math.min(1, view.progress / view.target) * 100}%` }}
        />
      </span>
      <p className="gm-note mt-2 px-2.5 py-1.5 text-sm leading-snug">{mission.tip}</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <MissionReward reward={mission.reward} />
        {done && (
          <button
            type="button"
            onClick={onClaim}
            disabled={claiming}
            className="gm-btn gm-btn-gold"
          >
            Resgatar
          </button>
        )}
      </div>
    </li>
  );
}
