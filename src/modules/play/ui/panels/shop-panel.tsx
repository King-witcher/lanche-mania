"use client";

import { useState } from "react";
import type { StoredFurniture } from "@/modules/cafe/client";
import { EXPANSIONS, FURNITURE, SUPPLIES, SURFACES, XP_BOOST_PACKS, type StyleLineKey } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../application/snapshot";
import { CurrencyIcon } from "../hud/currency";
import type { ShopSection } from "../interaction/overlay";
import { BoardPanel } from "./panel-shell";
import { ChestTab } from "./shop/chest-tab";
import { EventTab } from "./shop/event-tab";
import { ExpansionTab } from "./shop/expansion-tab";
import { FurnitureTab } from "./shop/furniture-tab";
import { LinesTab, newLineAt } from "./shop/lines-tab";
import { eventGroup, groupOf, SECTION_GROUPS, sectionToOpen, type Section } from "./shop/sections";
import { isNewAt } from "./shop/shop-card";
import { SectionTabs, ShopMenu } from "./shop/shop-nav";
import { SupplyTab } from "./shop/supply-tab";
import { SurfacesTab } from "./shop/surfaces-tab";
import { XpBoostTab } from "./shop/xp-boost-tab";

type ShopPanelProps = {
  snapshot: GameSnapshot;
  /** What is in the chest, with the changes still on their way to the server. */
  stored: readonly StoredFurniture[];
  nowMs: number;
  pending: boolean;
  /** Section open at first. */
  initialSection?: ShopSection;
  /** Collection open at first in "Coleções". */
  initialLine?: StyleLineKey;
  /** Section with what the current mission asks for: its items get a "Missão" tag. */
  wantedSection: ShopSection | null;
  onClose: () => void;
  onBuyFurniture: (furnitureKey: string) => void;
  onUseSurface: (surfaceKey: string) => void;
  onExpand: () => void;
  onBuySupply: (supplyKey: string, count: number) => void;
  onBuyXpBoost: (packKey: string) => void;
  onPlaceStored: (furnitureKey: string) => void;
};

/** The shop as a menu board: groups on the side (on top on phones), their sections in tabs, one at a time. */
export function ShopPanel({
  snapshot,
  stored,
  nowMs,
  pending,
  initialSection,
  initialLine,
  wantedSection,
  onClose,
  onBuyFurniture,
  onUseSurface,
  onExpand,
  onBuySupply,
  onBuyXpBoost,
  onPlaceStored,
}: ShopPanelProps) {
  const news = sectionsWithNews(snapshot);
  const events = eventGroup(snapshot.progress.level, nowMs);
  const groups = events ? [events, ...SECTION_GROUPS] : SECTION_GROUPS;
  const [chosen, setSection] = useState<Section>(() =>
    sectionToOpen(groupOf(initialSection ?? "stove", groups), initialSection ?? wantedSection, news),
  );
  const group = groupOf(chosen.key, groups);
  // An event may end with the shop open.
  const section = group.sections.find(({ key }) => key === chosen.key) ?? group.sections[0];
  const wanted = section.key === wantedSection;
  const { wallet } = snapshot;

  return (
    <BoardPanel title="Loja" onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-3 pt-7 sm:flex-row sm:gap-4">
        <div className="flex shrink-0 flex-col gap-2 sm:w-44 sm:border-r-2 sm:border-dashed sm:border-[#fff6e3]/20 sm:pr-3">
          <ShopMenu groups={groups} current={group} news={news} onOpen={(next) => setSection(sectionToOpen(next, wantedSection, news))} />
          <p className="gm-title flex gap-4 px-2.5 tabular-nums sm:mt-auto sm:flex-col sm:gap-1 sm:pb-2" role="group" aria-label="Seu saldo">
            {(["coins", "premium"] as const).map((currency) => (
              <span key={currency} className="inline-flex items-center gap-1.5">
                <CurrencyIcon currency={currency} className="size-6" />
                {formatCoins(wallet[currency])}
              </span>
            ))}
          </p>
        </div>

        {/* The key brings each group to its top, where the tabs are. */}
        <div key={group.key} role="tabpanel" aria-label={section.label} className="min-h-0 flex-1 overflow-y-auto pr-1 pb-2">
          <h3 className="gm-title text-2xl leading-tight text-[#f8c945]">{group.label}</h3>
          <SectionTabs group={group} current={section} news={news} onOpen={setSection} />
          <p className="mb-3 text-sm text-[#fff6e3]/80 empty:mb-2">{section.hint}</p>
          {section.type === "furniture" && (
            <FurnitureTab snapshot={snapshot} kind={section.key} wanted={wanted} onBuy={onBuyFurniture} />
          )}
          {section.type === "surface" && (
            <SurfacesTab snapshot={snapshot} kind={section.key} pending={pending} onUse={onUseSurface} />
          )}
          {section.type === "supply" && (
            <SupplyTab key={section.key} snapshot={snapshot} kind={section.key} pending={pending} wanted={wanted} onBuy={onBuySupply} />
          )}
          {section.type === "lines" && (
            <LinesTab
              snapshot={snapshot}
              pending={pending}
              initialLine={initialLine}
              onBuyFurniture={onBuyFurniture}
              onUseSurface={onUseSurface}
            />
          )}
          {section.type === "event" && (
            <EventTab
              snapshot={snapshot}
              event={section.event}
              nowMs={nowMs}
              pending={pending}
              onBuyFurniture={onBuyFurniture}
              onUseSurface={onUseSurface}
            />
          )}
          {section.type === "chest" && <ChestTab stored={stored} room={snapshot.cafe} nowMs={snapshot.serverNow} onPlace={onPlaceStored} />}
          {section.type === "xp_boost" && <XpBoostTab snapshot={snapshot} pending={pending} onBuy={onBuyXpBoost} />}
          {section.type === "expansion" && (
            <ExpansionTab snapshot={snapshot} pending={pending} wanted={wanted} onExpand={onExpand} />
          )}
        </div>
      </div>
    </BoardPanel>
  );
}

/** Sections with something the current level unlocked (styles already bought do not count). */
function sectionsWithNews({ progress: { level }, cafe }: GameSnapshot): ReadonlySet<ShopSection> {
  const surfaces = SURFACES.filter((s) => !cafe.ownedSurfaceKeys.includes(s.key));
  const fresh = [...FURNITURE, ...surfaces].filter((item) => isNewAt(level, item.unlockLevel));
  const news = new Set<ShopSection>(fresh.map((item) => item.kind));
  for (const supply of SUPPLIES) if (isNewAt(level, supply.unlockLevel)) news.add(supply.kind);
  if (newLineAt(level)) news.add("lines");
  if (EXPANSIONS.some((e) => e.tier === cafe.tier + 1 && isNewAt(level, e.unlockLevel))) news.add("expansion");
  if (XP_BOOST_PACKS.some((pack) => isNewAt(level, pack.unlockLevel))) news.add("xp_boost");
  return news;
}
