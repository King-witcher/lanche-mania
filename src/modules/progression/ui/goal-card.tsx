import type { ReactNode } from "react";
import type { Mission } from "@/modules/catalog";
import { MissionReward } from "./mission-reward";

export type GoalCardProps = {
  title: string;
  description: string;
  progress: number;
  target: number;
  completed: boolean;
  reward: Mission["reward"];
  /** Small labels over the title: how hard, how long it lasts. */
  labels?: ReactNode;
  tip?: string;
  /** A claim is in flight: disables the button. */
  claiming: boolean;
  onClaim: () => void;
};

/** A mission or a challenge: what to do, how far it is and what it pays. */
export function GoalCard({ title, description, progress, target, completed, reward, labels, tip, claiming, onClaim }: GoalCardProps) {
  return (
    <li className="gm-slot p-3">
      {labels && <p className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">{labels}</p>}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="gm-title leading-tight">{title}</p>
          <p className="text-sm text-[#4a2e1b]/75">{description}</p>
        </div>
        <span className="gm-title shrink-0 text-sm tabular-nums">
          {progress.toLocaleString("pt-BR")}/{target.toLocaleString("pt-BR")}
        </span>
      </div>
      <span className="gm-bar mt-2">
        <span className="gm-bar-fill gm-bar-fill-mint" style={{ width: `${Math.min(1, progress / target) * 100}%` }} />
      </span>
      {tip && <p className="gm-note mt-2 px-2.5 py-1.5 text-sm leading-snug">{tip}</p>}
      <div className="mt-2 flex items-center justify-between gap-3">
        <MissionReward reward={reward} />
        {completed && (
          <button type="button" onClick={onClaim} disabled={claiming} className="gm-btn gm-btn-gold">
            Resgatar
          </button>
        )}
      </div>
    </li>
  );
}
