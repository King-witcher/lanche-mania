"use client";

import { LoyaltyCard, MissionsPanel, type LoyaltyCardProps, type MissionView } from "@/modules/progression/client";
import { PanelShell } from "./panel-shell";

type MissionsSheetProps = {
  missions: MissionView[];
  loyaltyCard: LoyaltyCardProps;
  claiming: boolean;
  onClaim: (missionKey: string) => void;
  onClaimAll: () => void;
  onClose: () => void;
};

export function MissionsSheet({ missions, loyaltyCard, claiming, onClaim, onClaimAll, onClose }: MissionsSheetProps) {
  return (
    <PanelShell title="Missões" onClose={onClose}>
      <h3 className="gm-title mb-1">Cartão fidelidade</h3>
      <LoyaltyCard {...loyaltyCard} />
      <h3 className="gm-title mt-4 mb-1">Missões em andamento</h3>
      <MissionsPanel missions={missions} onClaim={onClaim} onClaimAll={onClaimAll} claiming={claiming} />
    </PanelShell>
  );
}
