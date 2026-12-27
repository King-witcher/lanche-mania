"use client";

import { useMemo, useState } from "react";
import { type CafeView, ownsSurfaceInSomeColor, type StoredFurniture } from "@/modules/cafe/client";
import { COMFORT_LEVELS, EXPANSIONS, FURNITURE, SUPPLIES, SURFACES, XP_BOOST_PACKS, type StyleLineKey } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { CurrencyIcon } from "../kit/currency";
import type { ShopSection } from "../interaction/overlay";
import { ShopFront } from "../kit/panel-shell";
import { ChestTab } from "./shop/chest-tab";
import { ComfortTab } from "./shop/comfort-tab";
import { EventTab } from "./shop/event-tab";
import { ExpansionTab } from "./shop/expansion-tab";
import { FurnitureTab } from "./shop/furniture-tab";
import { LinesTab } from "./shop/lines-tab";
import { hasLineNewsAt } from "./shop/line-shelf";
import { groupOf, groupsWith, SECTION_GROUPS, sectionToOpen, type Section } from "./shop/sections";
import { isNewAt } from "./shop/shop-card";
import { SectionTabs, ShopMenu } from "./shop/shop-nav";
import { SupplyTab } from "./shop/supply-tab";
import { SurfacesTab } from "./shop/surfaces-tab";
import { useOpenEvents } from "./shop/use-open-events";
import { XpBoostTab } from "./shop/xp-boost-tab";

type ShopPanelProps = {
  snapshot: GameSnapshot;
  /** What is in the chest, with the changes still on their way to the server. */
  stored: readonly StoredFurniture[];
  pending: boolean;
  /** Section open at first. */
  initialSection?: ShopSection;
  /** The only sections open to who is in the tutorial; null for the whole shop. */
  onlySections: readonly ShopSection[] | null;
  /** Collection open at first in "Coleções". */
  initialLine?: StyleLineKey;
  /** Section with what the current mission asks for: its items get a "Missão" tag. */
  wantedSection: ShopSection | null;
  onClose: () => void;
  onBuyFurniture: (furnitureKey: string) => void;
  onUseSurface: (surfaceKey: string) => void;
  /** Shows a floor, wall or door in the room before it is bought. */
  onTryOn: (surfaceKey: string) => void;
  onExpand: () => void;
  onImproveComfort: (toLevel: number) => void;
  onBuySupply: (supplyKey: string, count: number) => void;
  onBuyXpBoost: (packKey: string) => void;
  onPlaceStored: (furnitureKey: string) => void;
  onSellStored: (furnitureKey: string) => void;
};

/** The shop front: groups on the side (on top on phones), their sections in tabs, one at a time. */
export function ShopPanel({
  snapshot,
  stored,
  pending,
  initialSection,
  onlySections,
  initialLine,
  wantedSection,
  onClose,
  onBuyFurniture,
  onUseSurface,
  onTryOn,
  onExpand,
  onImproveComfort,
  onBuySupply,
  onBuyXpBoost,
  onPlaceStored,
  onSellStored,
}: ShopPanelProps) {
  const { cafe, progress } = snapshot;
  const news = useMemo(() => sectionsWithNews(progress.level, cafe), [progress.level, cafe]);
  const events = useOpenEvents(progress.level);
  const everyGroup = events ? [events, ...SECTION_GROUPS] : SECTION_GROUPS;
  const groups = onlySections ? groupsWith(onlySections) : everyGroup;
  const [chosen, setSection] = useState<Section>(() =>
    sectionToOpen(groupOf(initialSection ?? "stove", groups), initialSection ?? wantedSection, news),
  );
  const group = groupOf(chosen.key, groups);
  // An event may end with the shop open.
  const section = group.sections.find(({ key }) => key === chosen.key) ?? group.sections[0];
  const wanted = section.key === wantedSection;
  const { wallet } = snapshot;

  return (
    <ShopFront title="Loja" onClose={onClose}>
      <div className="flex min-h-0 flex-1 flex-col gap-2 pt-12 sm:flex-row sm:gap-4 sm:pt-14">
        <div className="shrink-0 sm:w-44 sm:border-r-2 sm:border-dashed sm:border-[#4a2e1b]/25 sm:pr-3 sm:pl-1">
          <ShopMenu groups={groups} current={group} news={news} onOpen={(next) => setSection(sectionToOpen(next, wantedSection, news))} />
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3 pr-3 pl-1">
            <h3 className="gm-title text-xl leading-tight sm:text-2xl">{group.label}</h3>
            <p className="gm-title flex shrink-0 gap-3 tabular-nums" role="group" aria-label="Seu saldo">
              {(["coins", "premium"] as const).map((currency) => (
                <span key={currency} className="inline-flex items-center gap-1.5">
                  <CurrencyIcon currency={currency} className="size-6" />
                  {formatCoins(wallet[currency])}
                </span>
              ))}
            </p>
          </div>
          <SectionTabs group={group} current={section} news={news} onOpen={setSection} />
          {/* The key brings each section to its top. */}
          <div key={section.key} role="tabpanel" aria-label={section.label} className="gm-scroll min-h-0 flex-1 px-1 pb-2">
            <p className="mb-2.5 text-sm text-[#4a2e1b]/80">{section.hint}</p>
            {section.type === "furniture" && (
              <FurnitureTab snapshot={snapshot} kind={section.key} wanted={wanted} onBuy={onBuyFurniture} />
            )}
            {section.type === "surface" && (
              <SurfacesTab snapshot={snapshot} kind={section.key} pending={pending} onUse={onUseSurface} onTryOn={onTryOn} />
            )}
            {section.type === "supply" && (
              <SupplyTab key={section.key} snapshot={snapshot} kind={section.key} pending={pending} wanted={wanted} onBuy={onBuySupply} />
            )}
            {section.type === "lines" && (
              <LinesTab
                snapshot={snapshot}
                stored={stored}
                pending={pending}
                initialLine={initialLine}
                onBuyFurniture={onBuyFurniture}
                onUseSurface={onUseSurface}
                onTryOn={onTryOn}
              />
            )}
            {section.type === "event" && (
              <EventTab
                snapshot={snapshot}
                event={section.event}
                pending={pending}
                onBuyFurniture={onBuyFurniture}
                onUseSurface={onUseSurface}
                onTryOn={onTryOn}
              />
            )}
            {section.type === "chest" && (
              <ChestTab
                stored={stored}
                keepsakes={snapshot.gifts.keepsakes}
                room={snapshot.cafe}
                waiters={snapshot.dining.waiters.length}
                playerLevel={snapshot.progress.level}
                nowMs={snapshot.serverNow}
                onPlace={onPlaceStored}
                onSell={onSellStored}
              />
            )}
            {section.type === "xp_boost" && <XpBoostTab snapshot={snapshot} pending={pending} onBuy={onBuyXpBoost} />}
            {section.type === "comfort" && <ComfortTab snapshot={snapshot} pending={pending} wanted={wanted} onImprove={onImproveComfort} />}
            {section.type === "expansion" && (
              <ExpansionTab snapshot={snapshot} pending={pending} wanted={wanted} onExpand={onExpand} />
            )}
          </div>
        </div>
      </div>
    </ShopFront>
  );
}

/** Sections with something the current level unlocked (styles already bought do not count). */
function sectionsWithNews(level: number, cafe: CafeView): ReadonlySet<ShopSection> {
  const surfaces = SURFACES.filter((s) => !ownsSurfaceInSomeColor(s.key, cafe.ownedSurfaceKeys));
  const fresh = [...FURNITURE, ...surfaces].filter((item) => isNewAt(level, item.unlockLevel));
  const news = new Set<ShopSection>(fresh.map((item) => item.kind));
  for (const supply of SUPPLIES) if (isNewAt(level, supply.unlockLevel)) news.add(supply.kind);
  if (hasLineNewsAt(level)) news.add("lines");
  if (EXPANSIONS.some((e) => e.tier === cafe.tier + 1 && isNewAt(level, e.unlockLevel))) news.add("expansion");
  if (COMFORT_LEVELS.some((c) => c.level === cafe.comfortLevel + 1 && isNewAt(level, c.unlockLevel))) news.add("comfort");
  if (XP_BOOST_PACKS.some((pack) => isNewAt(level, pack.unlockLevel))) news.add("xp_boost");
  return news;
}
