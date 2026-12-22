"use client";

import { findMission } from "@/modules/catalog";
import type { MissionView } from "../application/views";
import { GoalCard } from "./goal-card";

export type MissionsPanelProps = {
  missions: MissionView[];
  onClaim: (missionKey: string) => void;
  /** A claim is in flight: disables the buttons. */
  claiming: boolean;
};

/** Rewards to claim first, then the missions in progress. */
export function MissionsPanel({ missions, onClaim, claiming }: MissionsPanelProps) {
  const completed = missions.filter((view) => view.completed);
  const inProgress = missions.filter((view) => !view.completed);
  return (
    <ul className="flex flex-col gap-2">
      {[...completed, ...inProgress].map(({ key, ...view }) => {
        const mission = findMission(key);
        if (!mission) return null;
        const { title, description, tip, reward } = mission;
        return (
          <GoalCard key={key} {...view} {...{ title, description, tip, reward }} claiming={claiming} onClaim={() => onClaim(key)} />
        );
      })}
    </ul>
  );
}
