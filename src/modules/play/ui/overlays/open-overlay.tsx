"use client";

import { scheduleClosing, setCafeOpen, updateProfile } from "../actions";
import { SellDialog } from "../edit/sell-dialog";
import { DOOR_SIGN_CLEARANCE } from "../guide/guide-balloon";
import { DoorTooltip } from "../hud/door-tooltip";
import { ItemTooltip } from "../hud/item-tooltip";
import type { Overlay } from "../interaction/overlay";
import { DiscardDialog } from "../panels/discard-dialog";
import { ProfileDialog, type ProfileChanges } from "../panels/profile-dialog";
import { StoveModal } from "../panels/stove-modal";
import { SwapDialog } from "../panels/swap-dialog";
import { UpgradeDialog } from "../panels/upgrade-dialog";
import { FollowItem } from "../scene/follow-item";
import { DOOR_ID } from "../scene/types";
import { OpenPanel } from "./open-panel";
import type { OverlayContext } from "./overlay-context";

type OpenOverlayProps = OverlayContext & { overlay: Overlay; onStampedHere: () => void };

/** The one dialog, panel or tooltip open on the game screen, if any. */
export function OpenOverlay({ overlay, onStampedHere, ...context }: OpenOverlayProps) {
  const { snapshot, cafe, nowMs, pending, scene, guide, run, modeApi, kitchen, layout, setOverlay, close } = context;
  const playing = modeApi.mode.kind === "play";

  const askToDiscard = (itemId: string) => setOverlay({ kind: "discard", itemId });
  const startEdit = (itemId: string) => {
    close();
    layout.clearHistory();
    modeApi.select(itemId);
  };

  switch (overlay?.kind) {
    case undefined:
      return null;

    case "panel":
      return <OpenPanel {...context} open={overlay} onStampedHere={onStampedHere} />;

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
          kitchen={kitchen}
          onShowRecipes={() => setOverlay({ kind: "recipes", stoveId })}
          onDiscard={() => askToDiscard(stoveId)}
          onEdit={() => startEdit(stoveId)}
          onImprove={(offer) => setOverlay({ kind: offer, stoveId })}
          onClose={close}
        />
      );
    }

    case "item-tip": {
      const { itemId } = overlay;
      if (!playing) return null;
      return (
        <FollowItem key={itemId} scene={scene} itemId={itemId} avoidHud>
          <ItemTooltip
            snapshot={snapshot}
            itemId={itemId}
            onEdit={() => startEdit(itemId)}
            onDiscard={() => askToDiscard(itemId)}
          />
        </FollowItem>
      );
    }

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

    case "profile": {
      const save = ({ displayName, cafeName, avatarKey }: ProfileChanges) =>
        void run(() => updateProfile(displayName, cafeName, avatarKey)).then((result) => result?.ok && close());
      return <ProfileDialog player={snapshot.player} pending={pending} onSave={save} onClose={close} />;
    }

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
      const { stoveId } = overlay;
      return (
        <UpgradeDialog
          snapshot={snapshot}
          stoveId={stoveId}
          pending={pending}
          onConfirm={(toLevel) => void kitchen.upgrade(stoveId, toLevel).then((ok) => ok && close())}
          onClose={close}
        />
      );
    }

    case "swap": {
      const { stoveId } = overlay;
      return (
        <SwapDialog
          snapshot={snapshot}
          stoveId={stoveId}
          pending={pending}
          onConfirm={(furnitureKey) => void kitchen.swap(stoveId, furnitureKey).then((ok) => ok && close())}
          onClose={close}
        />
      );
    }

    case "sell": {
      const item = cafe.items.find((i) => i.id === overlay.itemId);
      if (!item) return null;
      const sell = () => {
        layout.sellItem(item.id);
        close();
      };
      return <SellDialog item={item} onClose={close} onConfirm={sell} />;
    }
  }
}
