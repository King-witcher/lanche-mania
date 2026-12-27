"use client";

import { useState } from "react";
import type { AlreadyHas } from "../../application/level-unlocks";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { PanelShell } from "../kit/panel-shell";
import { LevelDetails } from "./level-details";
import { LevelStrip } from "./level-strip";

/** Level 1 is where everyone starts: nothing is earned by reaching it. */
const FIRST_EARNED_LEVEL = 2;

type LevelsDialogProps = Pick<GameSnapshot, "progress" | "xpBoost"> & { has: AlreadyHas; onClose: () => void };

/** What each level gave, up to the next one, which it opens on. What comes after that stays a surprise (GDD §7). */
export function LevelsDialog({ progress, xpBoost, has, onClose }: LevelsDialogProps) {
  const next = progress.level + 1;
  const [selected, setSelected] = useState(next);

  return (
    <PanelShell title="Níveis" onClose={onClose}>
      {/* Fixed height, so the arrows stay under the mouse from one level to the next. */}
      <div className="flex h-[min(34rem,66dvh)] flex-col">
        <LevelStrip first={FIRST_EARNED_LEVEL} last={next} selected={selected} onSelect={setSelected} />
        {/* Keyed by level: each one starts from the top. */}
        <div key={selected} role="tabpanel" aria-label={`Nível ${selected}`} className="min-h-0 flex-1 overflow-y-auto px-1 pt-2 pb-1">
          <LevelDetails level={selected} progress={progress} xpBoost={xpBoost} has={has} />
        </div>
      </div>
    </PanelShell>
  );
}
