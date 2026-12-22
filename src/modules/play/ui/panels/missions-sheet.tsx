"use client";

import { useEffect, useState } from "react";
import { ChallengeList, LoyaltyCard, MissionsPanel } from "@/modules/progression/client";
import type { GameSnapshot } from "../../application/snapshot";
import { GOAL_SECTIONS, goalsOf, type GoalSection } from "../state/goal-sections";
import type { Rewards } from "../state/use-rewards";
import type { SeenGoals } from "../state/use-seen-goals";
import { cx, ui } from "../theme";
import { PanelShell } from "./panel-shell";

type MissionsSheetProps = {
  snapshot: GameSnapshot;
  nowMs: number;
  rewards: Rewards;
  seenGoals: SeenGoals;
  onClose: () => void;
};

const LABELS: Record<GoalSection, string> = { today: "Hoje", more: "Mais" };

/** The loyalty card and the lessons; once those are over, what is for today and what lasts longer. */
export function MissionsSheet({ snapshot, nowMs, rewards, seenGoals, onClose }: MissionsSheetProps) {
  const { waiting } = rewards;
  const [section, setSection] = useState<GoalSection>(waiting.today === 0 && waiting.more > 0 ? "more" : "today");
  const { learning, missions } = snapshot.progress;
  const { markSeen } = seenGoals;

  // Also when a new goal arrives with the section open.
  useEffect(() => {
    if (!learning) markSeen(section);
  }, [learning, markSeen, section]);

  if (learning) {
    return (
      <PanelShell title="Missões" onClose={onClose}>
        <SectionTitle>Cartão fidelidade</SectionTitle>
        <LoyaltyCard {...rewards.loyaltyCard} />
        <ClaimAll rewards={rewards} />
        <SectionTitle>Missões em andamento</SectionTitle>
        <MissionsPanel missions={missions} onClaim={rewards.claimOne} claiming={rewards.claiming} />
      </PanelShell>
    );
  }

  return (
    <PanelShell title="Missões" onClose={onClose}>
      <div role="tablist" aria-label="Seções das missões" className="flex gap-2">
        {GOAL_SECTIONS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={key === section}
            onClick={() => setSection(key)}
            className={cx(ui.button, key === section && ui.gold, "relative flex-1 py-1.5 text-base")}
          >
            {LABELS[key]}
            <SectionBadge waiting={waiting[key]} news={seenGoals.news[key]} />
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={LABELS[section]} className="mt-3">
        <ClaimAll rewards={rewards} />
        {section === "today" ? (
          <Today snapshot={snapshot} nowMs={nowMs} rewards={rewards} />
        ) : (
          <More snapshot={snapshot} nowMs={nowMs} rewards={rewards} />
        )}
      </div>
    </PanelShell>
  );
}

type SectionProps = Pick<MissionsSheetProps, "snapshot" | "nowMs" | "rewards">;

function Today({ snapshot, nowMs, rewards }: SectionProps) {
  const { challenges } = goalsOf("today", snapshot);
  return (
    <>
      <SectionTitle>Cartão fidelidade</SectionTitle>
      <LoyaltyCard {...rewards.loyaltyCard} />
      <SectionTitle>Desafios do dia</SectionTitle>
      <ChallengeList challenges={challenges} nowMs={nowMs} onClaim={rewards.claimChallenge} claiming={rewards.claiming} />
      <Note>{challenges.length > 0 ? "Amanhã tem outros. " : "Você já fez todos os de hoje. "}O dia vira às 4 h da manhã.</Note>
    </>
  );
}

function More({ snapshot, nowMs, rewards }: SectionProps) {
  const { challenges, missions } = goalsOf("more", snapshot);
  return (
    <>
      <SectionTitle>Por tempo limitado</SectionTitle>
      <ChallengeList challenges={challenges} nowMs={nowMs} onClaim={rewards.claimChallenge} claiming={rewards.claiming} />
      {challenges.length === 0 && <Note>Nenhuma meta aberta agora. Logo aparece outra.</Note>}
      <SectionTitle>Sem pressa</SectionTitle>
      <MissionsPanel missions={missions} onClaim={rewards.claimOne} claiming={rewards.claiming} />
      {missions.length === 0 && <Note>Você já fez todas as missões.</Note>}
    </>
  );
}

function ClaimAll({ rewards }: { rewards: Rewards }) {
  if (rewards.claimable < 2) return null;
  return (
    <div className="mt-3 flex items-center justify-between gap-3">
      <p className="gm-title">{rewards.claimable} missões concluídas</p>
      <button type="button" onClick={rewards.claimAll} disabled={rewards.claiming} className={cx(ui.button, ui.gold)}>
        Resgatar tudo
      </button>
    </div>
  );
}

/** How many rewards wait there; just a dot when there is only something new to see. */
function SectionBadge({ waiting, news }: { waiting: number; news: boolean }) {
  if (waiting > 0) {
    return (
      <span className="absolute -top-2 -right-1.5 grid size-6 place-items-center rounded-full border-2 border-[#3b2414] bg-[#d9534f] text-sm leading-none text-white">
        {waiting}
        <span className="sr-only"> para resgatar</span>
      </span>
    );
  }
  return news ? (
    <span className="absolute -top-1.5 -right-1 size-3.5 rounded-full border-2 border-[#3b2414] bg-[#d9534f]">
      <span className="sr-only">tem novidade</span>
    </span>
  ) : null;
}

const SectionTitle = ({ children }: { children: string }) => <h3 className="gm-title mt-4 mb-1 first:mt-0">{children}</h3>;
const Note = ({ children }: { children: React.ReactNode }) => <p className={cx(ui.muted, "mt-2 text-sm")}>{children}</p>;
