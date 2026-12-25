import type { RefObject } from "react";
import type { CafeView } from "@/modules/cafe/client";
import type { GameSnapshot } from "../../application/snapshot";
import type { Guide } from "../guide/current-guide";
import type { TutorialStage } from "../guide/tutorial";
import type { Overlay } from "../interaction/overlay";
import type { CookingQueue } from "../interaction/use-cooking-queue";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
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
  nowMs: number;
  pending: boolean;
  scene: RefObject<SceneHandle | null>;
  guide: Guide | null;
  tutorial: TutorialStage;
  run: RunAction;
  modeApi: ScreenModeApi;
  kitchen: KitchenActions;
  cooking: CookingQueue;
  layout: LayoutActions;
  rewards: Rewards;
  seenGoals: SeenGoals;
  /** Leaves what is open waiting, to show something new in the room. */
  startTryOn: (tryOn: TryOn) => void;
  notify: (text: string) => void;
  setOverlay: (overlay: Overlay) => void;
  close: () => void;
};
