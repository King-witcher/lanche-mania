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
    return <p className="text-sm text-[#4a2e1b]/75">Nenhuma missão no momento.</p>;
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
      <div className="mt-2 flex items-center justify-between gap-3">
        <Reward reward={mission.reward} />
        {done && (
          <button
            type="button"
            onClick={onClaim}
            disabled={claiming}
            className="gm-btn gm-btn-gold"
          >
            {claiming ? "Resgatando..." : "Resgatar"}
          </button>
        )}
      </div>
    </li>
  );
}

function Reward({ reward: { coins, premium, xp } }: { reward: Mission["reward"] }) {
  const parts = [
    { icon: "gm-icon-coin", amount: coins, name: "moedas" },
    { icon: "gm-icon-bean", amount: premium, name: premium === 1 ? "Grão de Ouro" : "Grãos de Ouro" },
    { icon: "gm-icon-xp", amount: xp, name: "XP" },
  ].filter((part) => part.amount > 0);
  return (
    <span className="flex flex-wrap items-center gap-x-3 text-sm font-bold">
      <span className="sr-only">Recompensa:</span>
      {parts.map(({ icon, amount, name }) => (
        <span key={name} title={`${amount} ${name}`} className="inline-flex items-center gap-1 tabular-nums">
          <span aria-hidden className={`gm-icon size-5 ${icon}`} />
          {amount}
          <span className="sr-only">{name}</span>
        </span>
      ))}
    </span>
  );
}
