"use client";

import type { ChallengeSize } from "@/modules/catalog";
import { DAY, HOUR } from "@/shared/kernel";
import type { ChallengeView } from "../application/views";
import { GoalCard } from "./goal-card";

export type ChallengeListProps = {
  challenges: ChallengeView[];
  nowMs: number;
  onClaim: (challengeId: string) => void;
  /** A claim is in flight: disables the buttons. */
  claiming: boolean;
};

const SIZE_LABELS: Record<ChallengeSize, { text: string; className: string }> = {
  easy: { text: "Fácil", className: "bg-[#a9dfc6]" },
  medium: { text: "Médio", className: "bg-[#f8c945]" },
  hard: { text: "Difícil", className: "bg-[#f3a6b8]" },
  timed: { text: "Meta com prazo", className: "bg-[#f3dfba]" },
};
const SPECIAL_LABEL = { text: "Especial", className: "bg-[#f8c945]" };

/** Rewards to claim first, then the challenges still open, in the order they came. */
export function ChallengeList({ challenges, nowMs, onClaim, claiming }: ChallengeListProps) {
  const completed = challenges.filter((view) => view.completed);
  const inProgress = challenges.filter((view) => !view.completed);
  return (
    <ul className="flex flex-col gap-2">
      {[...completed, ...inProgress].map(({ id, reward, ...view }) => (
        <GoalCard
          key={id}
          {...view}
          reward={{ ...reward, xp: 0 }}
          labels={<ChallengeLabels view={view} nowMs={nowMs} />}
          claiming={claiming}
          onClaim={() => onClaim(id)}
        />
      ))}
    </ul>
  );
}

function ChallengeLabels({ view, nowMs }: { view: Pick<ChallengeView, "track" | "size" | "completed" | "endsAt">; nowMs: number }) {
  const { text, className } = view.track === "special" ? SPECIAL_LABEL : SIZE_LABELS[view.size];
  return (
    <>
      <span className={`gm-title rounded-full px-2 text-xs leading-5 text-[#3b2414] ${className}`}>{text}</span>
      {/* The daily ones all end together: their section says when. */}
      {view.track !== "daily" && !view.completed && <span className="text-[#4a2e1b]/75">{timeLeft(view.endsAt - nowMs)}</span>}
    </>
  );
}

/** Whole days while there are some, then hours. */
export function timeLeft(ms: number): string {
  const days = Math.floor(ms / DAY);
  if (days >= 1) return days === 1 ? "Falta 1 dia" : `Faltam ${days} dias`;
  const hours = Math.floor(ms / HOUR);
  if (hours >= 1) return hours === 1 ? "Falta 1 hora" : `Faltam ${hours} horas`;
  return "Últimos minutos";
}
