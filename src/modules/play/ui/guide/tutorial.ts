import { type FurnitureKind, MISSIONS, type RecipeKey } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import type { PanelKind, ShopSection } from "../interaction/overlay";

/**
 * How much of the screen a beginner sees (GDD §7). `coffee`: one dish, one
 * button. `welcome`: the second dish, until the first customer has eaten: the
 * editor empties the room, and nobody would see them come. `opening`: the
 * chairs too. `free`: everything, from level 2 on.
 */
export type TutorialStage = "coffee" | "welcome" | "opening" | "free";

const FREE_FROM_LEVEL = 2;
const FIRST_DISH: RecipeKey = "cafe_coado";

/**
 * Only the screen holds back: the server accepts any action the level allows.
 * `customersSeen`: who already ate and paid on screen.
 */
export function tutorialStage({ progress }: Pick<GameSnapshot, "progress">, customersSeen: number): TutorialStage {
  if (progress.level >= FREE_FROM_LEVEL) return "free";
  const isFirstOpen = progress.missions.some(({ key }) => key === MISSIONS[0].key);
  if (isFirstOpen || progress.servedRecipeKeys.length === 0) return "coffee";
  return customersSeen === 0 ? "welcome" : "opening";
}

const PANELS: Record<Exclude<TutorialStage, "free">, readonly PanelKind[]> = {
  coffee: ["menu"],
  welcome: ["menu", "missions"],
  opening: ["menu", "shop", "missions"],
};

export const showsPanel = (stage: TutorialStage, panel: PanelKind): boolean => stage === "free" || PANELS[stage].includes(panel);

/** The only dish on the menu; undefined when there is a choice. */
export const onlyDishAt = (stage: TutorialStage): RecipeKey | undefined => (stage === "coffee" ? FIRST_DISH : undefined);

/** Pieces the player may move, store or sell: before level 2, only the chairs a mission asks for, so the kitchen is never sold. */
export const canEditPiece = (stage: TutorialStage, kind: FurnitureKind | undefined): boolean =>
  stage === "free" || (stage === "opening" && kind === "chair");

/** The way to the whole layout and the chest. A beginner only needs it to take back what they stored: a chair is moved from its own card. */
export const canDecorate = (stage: TutorialStage, hasStored: boolean): boolean => stage === "free" || (stage === "opening" && hasStored);

/** What the shop sells; null for everything. `needsTable`: no side of a table left for a chair, maybe because one was sold. */
export function shopSectionsAt(stage: TutorialStage, needsTable: boolean): readonly ShopSection[] | null {
  if (stage === "free") return null;
  return needsTable ? ["chair", "table"] : ["chair"];
}
