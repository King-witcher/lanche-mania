"use client";

import { findFurniture } from "@/modules/catalog";
import { sendGift, sendLetter, updateProfile } from "../actions";
import { SellDialog } from "../edit/sell-dialog";
import { GiftOverlay } from "../gifts/gift-overlay";
import { COUNTER_BADGE_CLEARANCE } from "../guide/guide-balloon";
import { canEditPiece } from "../guide/tutorial";
import { CounterCard } from "../hud/counter-card";
import { ItemTooltip } from "../hud/item-tooltip";
import { isMoot, type Overlay } from "../interaction/overlay";
import { storedCount } from "../interaction/layout-ops";
import { canOffer, offerFor, offerLabel, offersFor } from "../interaction/piece-offer";
import { ACTION_ICONS } from "../kit/action-tile";
import { DraftOverlay } from "../letters/draft-overlay";
import { LetterOverlay } from "../letters/letter-overlay";
import { alreadyHasIn } from "../../application/level-unlocks";
import { LevelsDialog } from "../level-up/levels-dialog";
import { ChestPanel } from "../panels/chest-panel";
import { DiscardDialog } from "../panels/discard-dialog";
import { ExpansionDialog } from "../panels/expansion-dialog";
import { MenuModal } from "../panels/menu-modal";
import { ProfileDialog, type ProfileChanges } from "../panels/profile-dialog";
import { StoveModal } from "../panels/stove-modal";
import { SwapDialog } from "../panels/swap-dialog";
import { UpgradeDialog } from "../panels/upgrade-dialog";
import { FollowItem } from "../scene/follow-item";
import { wasTaken } from "../state/use-server-line";
import { WhatsNewDialog } from "../whats-new/whats-new-dialog";
import { ItemMenuOverlay } from "./item-menu-overlay";
import { OpenPanel } from "./open-panel";
import type { OverlayContext } from "./overlay-context";

type OpenOverlayProps = OverlayContext & { overlay: Overlay };

/** The one dialog, panel or tooltip open on the game screen, if any. */
export function OpenOverlay({ overlay, ...context }: OpenOverlayProps) {
  const { snapshot, cafe, pending, scene, guide, tutorial, run, modeApi, kitchen, cooking, layout, startEdit, startTryOn, notify, setOverlay, close } =
    context;
  const playing = modeApi.mode.kind === "play";

  const askToDiscard = (itemId: string) => setOverlay({ kind: "discard", itemId });
  const editOf = (itemId: string) => {
    const kind = cafe.items.find(({ id }) => id === itemId)?.kind;
    return canEditPiece(tutorial, kind) ? () => startEdit(itemId) : undefined;
  };
  const pieceOf = (itemId: string) => findFurniture(snapshot.cafe.items.find(({ id }) => id === itemId)?.furnitureKey ?? "");
  const improveOf = (itemId: string) => {
    const piece = pieceOf(itemId);
    const offer = piece && offerFor(piece, snapshot.progress.level);
    return offer ? { label: offerLabel(piece, offer), icon: ACTION_ICONS[offer], onClick: () => setOverlay({ kind: offer, itemId }) } : undefined;
  };
  const upgradeOf = (itemId: string) => {
    const piece = pieceOf(itemId);
    return piece && canOffer(piece, "upgrade") ? () => setOverlay({ kind: "upgrade", itemId }) : undefined;
  };
  const swapOf = (itemId: string) => {
    const piece = pieceOf(itemId);
    const canSwap = piece && canEditPiece(tutorial, piece.kind) && offersFor(piece, snapshot.progress.level).includes("swap");
    return canSwap ? () => setOverlay({ kind: "swap", itemId }) : undefined;
  };

  switch (overlay?.kind) {
    case undefined:
      return null;

    case "panel":
      return <OpenPanel {...context} open={overlay} />;

    case "recipes": {
      const { stoveId } = overlay;
      return (
        <MenuModal
          snapshot={snapshot}
          stoveId={stoveId}
          wantedRecipeKey={guide?.wantedRecipeKey}
          tutorial={tutorial}
          cooking={cooking}
          onEditStove={editOf(stoveId)}
          improveStove={improveOf(stoveId)}
          onClose={close}
        />
      );
    }

    case "stove": {
      const { stoveId } = overlay;
      return (
        <StoveModal
          snapshot={snapshot}
          stoveId={stoveId}
          pending={pending}
          kitchen={kitchen}
          onEmpty={() => cooking.empty(stoveId) && close()}
          onShowRecipes={() => setOverlay({ kind: "recipes", stoveId })}
          onDiscard={() => askToDiscard(stoveId)}
          onEdit={editOf(stoveId)}
          onUpgrade={upgradeOf(stoveId)}
          onSwap={swapOf(stoveId)}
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

    case "expansion": {
      if (isMoot(overlay, cafe)) return null;
      const expand = () => void layout.expand().then((result) => result?.ok && close());
      return <ExpansionDialog snapshot={snapshot} pending={pending} onConfirm={expand} onClose={close} />;
    }

    case "mailbox":
    case "letter":
      return <LetterOverlay {...context} overlay={overlay} />;

    case "gift":
      return <GiftOverlay {...context} overlay={overlay} />;

    case "write-letter":
    case "give-gift":
      return (
        <DraftOverlay
          draft={overlay}
          neighbors={snapshot.neighbors}
          sender={{ level: snapshot.progress.level, wallet: snapshot.wallet, sentGifts: snapshot.gifts.sent }}
          pending={pending}
          sendLetter={(letter) => wasTaken(run(() => sendLetter(letter)))}
          sendGift={(gift) => wasTaken(run(() => sendGift(gift)))}
          setDraft={setOverlay}
          notify={notify}
          onClose={close}
        />
      );

    case "profile": {
      const save = ({ displayName, cafeName, avatarKey }: ProfileChanges) =>
        void run(() => updateProfile(displayName, cafeName, avatarKey)).then((result) => result?.ok && close());
      return <ProfileDialog player={snapshot.player} pending={pending} onSave={save} onClose={close} />;
    }

    case "whats-new":
      return <WhatsNewDialog playerLevel={snapshot.progress.level} onClose={close} />;

    case "levels":
      return <LevelsDialog progress={snapshot.progress} xpBoost={snapshot.xpBoost} has={alreadyHasIn(snapshot)} onClose={close} />;

    case "discard": {
      const { itemId } = overlay;
      return (
        <DiscardDialog
          snapshot={snapshot}
          itemId={itemId}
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
          onSwap={swapOf(itemId)}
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
          onConfirm={(swap) => void kitchen.swap(swap).then((ok) => ok && close())}
          onTryOn={(swap) => startTryOn({ kind: "swap", swap })}
          onClose={close}
        />
      );
    }

    case "chest": {
      const place = (furnitureKey: string) => {
        close();
        layout.takeInHand(furnitureKey, { fromChest: true });
      };
      return (
        <ChestPanel
          snapshot={{ ...snapshot, cafe }}
          onPlace={place}
          onSell={(furnitureKey) => setOverlay({ kind: "sell-stored", furnitureKey })}
          onClose={close}
        />
      );
    }

    case "sell-stored": {
      const { furnitureKey } = overlay;
      const quantity = storedCount(cafe.stored, furnitureKey);
      if (quantity === 0) return null;
      const backToChest = () => setOverlay({ kind: "chest" });
      const sell = (count: number) => {
        layout.sellStored(furnitureKey, count);
        backToChest();
      };
      return <SellDialog furnitureKey={furnitureKey} quantity={quantity} onClose={backToChest} onConfirm={sell} />;
    }

    case "sell": {
      const item = cafe.items.find((i) => i.id === overlay.itemId);
      if (!item) return null;
      const sell = () => {
        layout.sellItem(item.id);
        close();
      };
      return <SellDialog furnitureKey={item.furnitureKey} onClose={close} onConfirm={sell} />;
    }
  }
}
