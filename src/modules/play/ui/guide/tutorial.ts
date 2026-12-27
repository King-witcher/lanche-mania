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

type ShopNeeds = { /** No side of a table left for a chair. */ needsTable: boolean; hasStored: boolean };

/** What the shop sells; null for everything. A sold table can be bought back, and a stored piece taken from the chest. */
export function shopSectionsAt(stage: TutorialStage, { needsTable, hasStored }: ShopNeeds): readonly ShopSection[] | null {
  if (stage === "free") return null;
  return ["chair", ...(needsTable ? (["table"] as const) : []), ...(hasStored ? (["chest"] as const) : [])];
}
