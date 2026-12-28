import type { RefObject } from "react";
import type { CafeView } from "@/modules/cafe/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import type { Guide } from "../guide/current-guide";
import type { TutorialStage } from "../guide/tutorial";
import type { Overlay } from "../interaction/overlay";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import type { KitchenQueue } from "../interaction/use-kitchen-queue";
import type { LayoutActions } from "../interaction/use-layout-actions";
import type { ScreenModeApi } from "../interaction/use-screen-mode";
import type { SceneHandle } from "../scene/types";
import type { RunAction } from "../state/use-game";
import type { Rewards } from "../state/use-rewards";
import type { SeenGoals } from "../state/use-seen-goals";
import type { TryOn } from "../try-on/try-on";

/** What the game screen hands to whatever is open on top of it. */
export type OverlayContext = {
  snapshot: GameSnapshot;
  /** The layout with the changes still on their way to the server. */
  cafe: CafeView;
  pending: boolean;
  scene: RefObject<SceneHandle | null>;
  guide: Guide | null;
  tutorial: TutorialStage;
  run: RunAction;
  modeApi: ScreenModeApi;
  kitchen: KitchenActions;
  cooking: KitchenQueue;
  layout: LayoutActions;
  rewards: Rewards;
  seenGoals: SeenGoals;
  /** Opens the scratch card in place of what is open; missing until the player has one. */
  onScratchCard?: () => void;
  /** Closes what is open and goes to the layout editor, with this piece selected. */
  startEdit: (itemId: string) => void;
  /** Leaves what is open waiting, to show something new in the room. */
  startTryOn: (tryOn: TryOn) => void;
  notify: (text: string) => void;
  setOverlay: (overlay: Overlay) => void;
  close: () => void;
};
