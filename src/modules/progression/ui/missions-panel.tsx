"use client";

import { findMission, type Mission } from "@/modules/catalog";
import type { MissionView } from "../application/views";

export type MissionsPanelProps = {
  missions: MissionView[];
  onClaim: (missionKey: string) => void;
  /** Key of the mission whose claim is in flight (disables its button). */
  claimingKey?: string | null;
};

export function MissionsPanel({ missions, onClaim, claimingKey = null }: MissionsPanelProps) {
  if (missions.length === 0) {
    return <p className="text-sm text-amber-900/70">Nenhuma missão no momento.</p>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {missions.map((view) => {
        const mission = findMission(view.key);
        if (!mission) return null;
        return (
          <MissionItem
            key={view.key}
            view={view}
            mission={mission}
            claiming={claimingKey === view.key}
            onClaim={() => onClaim(view.key)}
          />
        );
      })}
    </ul>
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
    <li className="rounded-xl border border-amber-200 bg-white/90 p-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-amber-950">{mission.title}</p>
          <p className="text-sm text-amber-900/80">{mission.description}</p>
        </div>
        <span className="shrink-0 text-xs font-medium text-amber-800">
          {view.progress}/{view.target}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="text-xs text-amber-900/80">{rewardText(mission.reward)}</span>
        {done && (
          <button
            type="button"
            onClick={onClaim}
            disabled={claiming}
            className="rounded-lg bg-amber-500 px-3 py-1 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
          >
            {claiming ? "Resgatando..." : "Resgatar"}
          </button>
        )}
      </div>
    </li>
  );
}

function rewardText({ coins, premium, xp }: Mission["reward"]): string {
  const parts = [
    coins > 0 && `${coins} moedas`,
    premium > 0 && `${premium} ${premium === 1 ? "Grão de Ouro" : "Grãos de Ouro"}`,
    xp > 0 && `${xp} XP`,
  ].filter(Boolean);
  return `Recompensa: ${parts.join(" · ")}`;
}
