"use client";

import { PantryTray } from "../hud/pantry-tray";
import { buySupply, buyXpBoost, hireWaiter, improveComfort, setFavoriteNeighbor } from "../actions";
import type { Overlay } from "../interaction/overlay";
import { tablesAreFull } from "../guide/next-step";
import { shopSectionsAt } from "../guide/tutorial";
import { wrappedGifts } from "../gifts/gift-text";
import { unreadLetters } from "../letters/letter-text";
import { MenuModal } from "../panels/menu-modal";
import { MissionsSheet } from "../panels/missions-sheet";
import { NeighborsPanel } from "../panels/neighbors-panel";
import { ShopPanel } from "../panels/shop-panel";
import { StaffPanel } from "../panels/staff-panel";
import type { OverlayContext } from "./overlay-context";

type OpenPanelProps = OverlayContext & { open: Extract<Overlay, { kind: "panel" }> };

/** The panel of the toolbar button the player pressed. */
export function OpenPanel({ open, ...context }: OpenPanelProps) {
  const {
    snapshot,
    cafe,
    nowMs,
    pending,
    guide,
    tutorial,
    run,
    modeApi,
    cooking,
    layout,
    rewards,
    seenGoals,
    startTryOn,
    setOverlay,
    close,
  } = context;

  switch (open.panel) {
    case "menu":
      return (
        <MenuModal
          snapshot={snapshot}
          nowMs={nowMs}
          wantedRecipeKey={guide?.wantedRecipeKey}
          tutorial={tutorial}
          cooking={cooking}
          onClose={close}
        />
      );

    case "pantry": {
      const pick = (supplyKey: string) => {
        close();
        modeApi.startUsing(supplyKey);
      };
      const shop = () => {
        const wanted = guide?.wantedShopSection;
        setOverlay({ kind: "panel", panel: "shop", shopSection: wanted === "potion" ? wanted : "seasoning" });
      };
      return <PantryTray snapshot={snapshot} nowMs={nowMs} onPick={pick} onShop={shop} />;
    }

    case "shop": {
      const place = (furnitureKey: string, options?: { fromChest: true }) => {
        close();
        layout.takeInHand(furnitureKey, options);
      };
      return (
        <ShopPanel
          snapshot={{ ...snapshot, cafe }}
          stored={cafe.stored}
          nowMs={nowMs}
          pending={pending}
          initialSection={open.shopSection}
          onlySections={shopSectionsAt(tutorial, { needsTable: tablesAreFull(cafe), hasStored: cafe.stored.length > 0 })}
          initialLine={open.shopLine}
          wantedSection={guide?.wantedShopSection ?? null}
          onClose={close}
          onBuyFurniture={(furnitureKey) => place(furnitureKey)}
          onUseSurface={layout.chooseSurface}
          onTryOn={(surfaceKey) => startTryOn({ kind: "surface", surfaceKey })}
          onExpand={layout.expand}
          onImproveComfort={(toLevel) => void run(() => improveComfort(toLevel))}
          onBuySupply={(supplyKey, count) => void run(() => buySupply(supplyKey, count))}
          onBuyXpBoost={(packKey) => void run(() => buyXpBoost(packKey))}
          onSellStored={(furnitureKey) => setOverlay({ kind: "sell-stored", furnitureKey })}
          onPlaceStored={(furnitureKey) => place(furnitureKey, { fromChest: true })}
        />
      );
    }

    case "staff":
      return <StaffPanel snapshot={snapshot} pending={pending} onClose={close} onHire={() => void run(hireWaiter)} />;

    case "missions":
      return <MissionsSheet snapshot={snapshot} nowMs={nowMs} rewards={rewards} seenGoals={seenGoals} onClose={close} />;

    case "neighbors":
      return (
        <NeighborsPanel
          neighbors={snapshot.neighbors}
          playerLevel={snapshot.progress.level}
          pending={pending}
          onFavorite={(id, favorite) => void run(() => setFavoriteNeighbor(id, favorite))}
          onWrite={(toId) => setOverlay({ kind: "write-letter", toId })}
          onGift={(toId) => setOverlay({ kind: "give-gift", toId })}
          mailbox={{ letters: unreadLetters(snapshot.letters).length, gifts: wrappedGifts(snapshot.gifts.received).length, onOpen: () => setOverlay({ kind: "mailbox" }) }}
          onClose={close}
        />
      );
  }
}
