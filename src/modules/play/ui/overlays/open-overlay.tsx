"use client";

import { findFurniture, RELEASES } from "@/modules/catalog";
import { scheduleClosing, setCafeOpen, updateProfile } from "../actions";
import { SellDialog } from "../edit/sell-dialog";
import { COUNTER_BADGE_CLEARANCE, DOOR_SIGN_CLEARANCE } from "../guide/guide-balloon";
import { canEditPiece, onlyDishAt } from "../guide/tutorial";
import { CounterCard } from "../hud/counter-card";
import { DoorTooltip } from "../hud/door-tooltip";
import { ItemTooltip } from "../hud/item-tooltip";
import { isMoot, type Overlay } from "../interaction/overlay";
import { storedCount } from "../interaction/layout-ops";
import { offerFor } from "../interaction/piece-offer";
import { LetterOverlay } from "../letters/letter-overlay";
import { alreadyHasIn } from "../../application/level-unlocks";
import { LevelsDialog } from "../level-up/levels-dialog";
import { DiscardDialog } from "../panels/discard-dialog";
import { ExpansionDialog } from "../panels/expansion-dialog";
import { ProfileDialog, type ProfileChanges } from "../panels/profile-dialog";
import { StoveModal } from "../panels/stove-modal";
import { SwapDialog } from "../panels/swap-dialog";
import { UpgradeDialog } from "../panels/upgrade-dialog";
import { FollowItem } from "../scene/follow-item";
import { DOOR_ID } from "../scene/types";
import { shareCafe } from "../share/share-cafe";
import { WhatsNewDialog } from "../whats-new/whats-new-dialog";
import { ItemMenuOverlay } from "./item-menu-overlay";
import { OpenPanel } from "./open-panel";
import type { OverlayContext } from "./overlay-context";

type OpenOverlayProps = OverlayContext & { overlay: Overlay };

/** The one dialog, panel or tooltip open on the game screen, if any. */
export function OpenOverlay({ overlay, ...context }: OpenOverlayProps) {
  const { snapshot, cafe, nowMs, pending, scene, guide, tutorial, run, modeApi, kitchen, layout, notify, setOverlay, close } = context;
  const playing = modeApi.mode.kind === "play";

  const askToDiscard = (itemId: string) => setOverlay({ kind: "discard", itemId });
  const startEdit = (itemId: string) => {
    close();
    layout.clearHistory();
    modeApi.select(itemId);
  };
  const editOf = (itemId: string) => {
    const kind = cafe.items.find(({ id }) => id === itemId)?.kind;
    return canEditPiece(tutorial, kind) ? () => startEdit(itemId) : undefined;
  };
  const swapOf = (itemId: string) => {
    const piece = findFurniture(snapshot.cafe.items.find(({ id }) => id === itemId)?.furnitureKey ?? "");
    return piece && offerFor(piece, snapshot.progress.level) === "swap" ? () => setOverlay({ kind: "swap", itemId }) : undefined;
  };

  switch (overlay?.kind) {
    case undefined:
      return null;

    case "panel":
      return <OpenPanel {...context} open={overlay} />;

    case "recipes":
    case "stove": {
      const { stoveId } = overlay;
      return (
        <StoveModal
          snapshot={snapshot}
          stoveId={stoveId}
          view={overlay.kind === "recipes" ? "recipes" : "details"}
          nowMs={nowMs}
          pending={pending}
          wantedRecipeKey={guide?.wantedRecipeKey}
          onlyRecipeKey={onlyDishAt(tutorial)}
          kitchen={kitchen}
          onShowRecipes={() => setOverlay({ kind: "recipes", stoveId })}
          onDiscard={() => askToDiscard(stoveId)}
          onEdit={editOf(stoveId)}
          onImprove={(offer) => setOverlay({ kind: offer, itemId: stoveId })}
          onBuyPotions={() => setOverlay({ kind: "panel", panel: "shop", shopSection: "potion" })}
          onClose={close}
        />
      );
    }

    case "item-tip": {
      const { itemId } = overlay;
      if (!playing) return null;
      const filled = snapshot.kitchen.counters.find(({ id, servings }) => id === itemId && servings > 0);
      return (
        <FollowItem key={itemId} scene={scene} itemId={itemId} clearance={filled ? COUNTER_BADGE_CLEARANCE : 0} avoidHud>
          {filled ? (
            <CounterCard
              snapshot={snapshot}
              counter={filled}
              pending={pending}
              onSeason={(seasoningKey, amount) => {
                // The card stays open, for as long as if it had just been opened: its numbers show what each click did.
                setOverlay({ kind: "item-tip", itemId });
                void kitchen.season(itemId, seasoningKey, amount);
              }}
              onEdit={editOf(itemId)}
              onSwap={swapOf(itemId)}
              onDiscard={() => askToDiscard(itemId)}
            />
          ) : (
            <ItemTooltip snapshot={snapshot} itemId={itemId} onEdit={editOf(itemId)} onSwap={swapOf(itemId)} />
          )}
        </FollowItem>
      );
    }

    case "item-menu":
      return playing ? <ItemMenuOverlay {...context} itemId={overlay.itemId} /> : null;

    case "door": {
      if (!playing) return null;
      const { isOpen, closesWhenEmpty } = snapshot.dining.opening;
      const hasSign = !isOpen || closesWhenEmpty;
      const setOpen = (isOpen: boolean) => {
        close();
        void run(() => setCafeOpen(isOpen));
      };
      return (
        <FollowItem scene={scene} itemId={DOOR_ID} clearance={hasSign ? DOOR_SIGN_CLEARANCE : 0} avoidHud>
          <DoorTooltip
            snapshot={snapshot}
            pending={pending}
            onSetOpen={setOpen}
            // The card stays open: it is what shows that the café is now waiting to close.
            onSchedule={(scheduled) => void run(() => scheduleClosing(scheduled))}
          />
        </FollowItem>
      );
    }

    case "expansion": {
      if (isMoot(overlay, cafe)) return null;
      const expand = () => void layout.expand().then((result) => result?.ok && close());
      return <ExpansionDialog snapshot={snapshot} pending={pending} onConfirm={expand} onClose={close} />;
    }

    case "mailbox":
    case "letter":
    case "write-letter":
      return <LetterOverlay {...context} overlay={overlay} />;

    case "profile": {
      const save = ({ displayName, cafeName, avatarKey }: ProfileChanges) =>
        void run(() => updateProfile(displayName, cafeName, avatarKey)).then((result) => result?.ok && close());
      return (
        <ProfileDialog
          player={snapshot.player}
          pending={pending}
          onSave={save}
          onShare={() => void shareCafe(snapshot.player).then((text) => text && notify(text))}
          onNews={() => setOverlay({ kind: "whats-new" })}
          onClose={close}
        />
      );
    }

    case "whats-new":
      return <WhatsNewDialog releases={RELEASES.slice(0, 1)} playerLevel={snapshot.progress.level} onClose={close} />;

    case "levels":
      return <LevelsDialog progress={snapshot.progress} xpBoost={snapshot.xpBoost} has={alreadyHasIn(snapshot)} onClose={close} />;

    case "discard": {
      const { itemId } = overlay;
      return (
        <DiscardDialog
          snapshot={snapshot}
          itemId={itemId}
          nowMs={nowMs}
          pending={pending}
          onConfirm={(from) => void kitchen.discard(itemId, from).then((ok) => ok && close())}
          onClose={close}
        />
      );
    }

    case "upgrade": {
      const { itemId } = overlay;
      return (
        <UpgradeDialog
          snapshot={snapshot}
          stoveId={itemId}
          pending={pending}
          onConfirm={(toLevel) => void kitchen.upgrade(itemId, toLevel).then((ok) => ok && close())}
          onClose={close}
        />
      );
    }

    case "swap": {
      const { itemId } = overlay;
      return (
        <SwapDialog
          snapshot={snapshot}
          itemId={itemId}
          pending={pending}
          onConfirm={(fromKey, toKey) => void kitchen.swap(itemId, fromKey, toKey).then((ok) => ok && close())}
          onClose={close}
        />
      );
    }

    case "sell-stored": {
      const { furnitureKey } = overlay;
      const quantity = storedCount(cafe.stored, furnitureKey);
      if (quantity === 0) return null;
      const backToChest = () => setOverlay({ kind: "panel", panel: "shop", shopSection: "chest" });
      const sell = (count: number) => {
        layout.sellStored(furnitureKey, count);
        backToChest();
      };
      return <SellDialog furnitureKey={furnitureKey} quantity={quantity} playerLevel={snapshot.progress.level} onClose={backToChest} onConfirm={sell} />;
    }

    case "sell": {
      const item = cafe.items.find((i) => i.id === overlay.itemId);
      if (!item) return null;
      const sell = () => {
        layout.sellItem(item.id);
        close();
      };
      return <SellDialog furnitureKey={item.furnitureKey} playerLevel={snapshot.progress.level} onClose={close} onConfirm={sell} />;
    }
  }
}
