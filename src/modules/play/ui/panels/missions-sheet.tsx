"use client";

import { MissionsPanel, type MissionView } from "@/modules/progression/client";
import { PanelShell } from "./panel-shell";

type MissionsSheetProps = {
  missions: MissionView[];
  claimingKey: string | null;
  onClaim: (missionKey: string) => void;
  onClose: () => void;
};

export function MissionsSheet({ missions, claimingKey, onClaim, onClose }: MissionsSheetProps) {
  return (
    <PanelShell title="Missões" onClose={onClose}>
      <MissionsPanel missions={missions} onClaim={onClaim} claimingKey={claimingKey} />
    </PanelShell>
  );
}
