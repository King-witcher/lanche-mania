"use server";
/**
 * Server actions of the game screen (the edge): read the session, validate
 * the input, read the clock once and run the use case through the action
 * pipeline. CONTRACT: these exported signatures are used by the game UI.
 */
import { z } from "zod";
import type { Rotation } from "@/modules/catalog";
import { requireUser } from "@/modules/identity";
import { systemNow } from "@/shared/kernel";
import type { PlayWork } from "../application/context";
import { runPlayerAction } from "../application/run-player-action";
import type { ActionResult } from "../application/snapshot";
import { acknowledgeRefund as acknowledgeRefundUseCase } from "../application/use-cases/acknowledge-refund";
import { buyFurniture as buyFurnitureUseCase } from "../application/use-cases/buy-furniture";
import { buySupply as buySupplyUseCase } from "../application/use-cases/buy-supply";
import { buyXpBoost as buyXpBoostUseCase } from "../application/use-cases/buy-xp-boost";
import { chooseRecipe as chooseRecipeUseCase } from "../application/use-cases/choose-recipe";
import { claimAllMissions as claimAllMissionsUseCase } from "../application/use-cases/claim-all-missions";
import { claimChallenge as claimChallengeUseCase } from "../application/use-cases/claim-challenge";
import { claimMission as claimMissionUseCase } from "../application/use-cases/claim-mission";
import { cleanStove as cleanStoveUseCase } from "../application/use-cases/clean-stove";
import { discardDish as discardDishUseCase } from "../application/use-cases/discard-dish";
import { discardServings as discardServingsUseCase } from "../application/use-cases/discard-servings";
import { expandCafe as expandCafeUseCase } from "../application/use-cases/expand-cafe";
import { hireWaiter as hireWaiterUseCase } from "../application/use-cases/hire-waiter";
import { moveFurniture as moveFurnitureUseCase } from "../application/use-cases/move-furniture";
import { openGift as openGiftUseCase } from "../application/use-cases/open-gift";
import { placeStoredFurniture as placeStoredFurnitureUseCase } from "../application/use-cases/place-stored-furniture";
import { readLetter as readLetterUseCase } from "../application/use-cases/read-letter";
import { rushCooking as rushCookingUseCase, type RushArgs } from "../application/use-cases/rush-cooking";
import { seasonCounter as seasonCounterUseCase } from "../application/use-cases/season-counter";
import { sellFurniture as sellFurnitureUseCase } from "../application/use-cases/sell-furniture";
import { sellStoredFurniture as sellStoredFurnitureUseCase } from "../application/use-cases/sell-stored-furniture";
import { sendGift as sendGiftUseCase } from "../application/use-cases/send-gift";
import { sendLetter as sendLetterUseCase } from "../application/use-cases/send-letter";
import { serveDish as serveDishUseCase } from "../application/use-cases/serve-dish";
import { storeFurniture as storeFurnitureUseCase } from "../application/use-cases/store-furniture";
import { setFavoriteNeighbor as setFavoriteNeighborUseCase } from "../application/use-cases/set-favorite-neighbor";
import { stampLoyaltyCard as stampLoyaltyCardUseCase } from "../application/use-cases/stamp-loyalty-card";
import { updateProfile as updateProfileUseCase } from "../application/use-cases/update-profile";
import { swapPieces as swapPiecesUseCase } from "../application/use-cases/swap-pieces";
import { improveComfort as improveComfortUseCase } from "../application/use-cases/improve-comfort";
import { upgradeStove as upgradeStoveUseCase } from "../application/use-cases/upgrade-stove";
import { applyPotion as applyPotionUseCase } from "../application/use-cases/apply-potion";
import { applySurfaceStyle } from "../application/use-cases/apply-surface-style";
import { gift, type GiftInput, id, invalidInput, key, letter, type LetterInput, swap, type SwapInput, tile } from "./action-input";

/** Only a sanity limit: the modules own the real ones. */
const name = z.string().max(200);
const MAX_SUPPLIES_AT_ONCE = 100;
const chestCount = z.int().min(1).max(1_000_000);
const rotation = z.literal([0, 90, 180, 270]);

const noArgs = z.object({});
const stoveArgs = z.object({ stoveId: id });
const placementArgs = { x: tile, y: tile, rotation };

/** Edge pipeline shared by every action: session → validation → clock → use case. */
async function perform<T>(
  schema: z.ZodType<T>,
  input: unknown,
  toWork: (args: T) => PlayWork,
): Promise<ActionResult> {
  const user = await requireUser(); // redirects to /login without a session
  const parsed = schema.safeParse(input);
  if (!parsed.success) return invalidInput();
  return runPlayerAction(user, systemNow(), toWork(parsed.data));
}

/** Catches up with the dining hall (coins from customers) without doing anything else. */
export async function syncGame(): Promise<ActionResult> {
  return perform(noArgs, {}, () => async () => {});
}

// kitchen
export async function chooseRecipe(stoveId: string, recipeKey: string): Promise<ActionResult> {
  return perform(z.object({ stoveId: id, recipeKey: key }), { stoveId, recipeKey }, (args) => (ctx) =>
    chooseRecipeUseCase(ctx, args),
  );
}

/** Diamonds on a dish that is cooking: one hour less, or ready now. */
export async function rushCooking(stoveId: string, amount: RushArgs["amount"]): Promise<ActionResult> {
  return perform(stoveArgs.extend({ amount: z.enum(["hour", "all"]) }), { stoveId, amount }, (args) => (ctx) => rushCookingUseCase(ctx, args));
}

/** One of the player's potions, on a dish that is cooking. */
export async function applyPotion(stoveId: string, potionKey: string): Promise<ActionResult> {
  return perform(z.object({ stoveId: id, potionKey: key }), { stoveId, potionKey }, (args) => (ctx) => applyPotionUseCase(ctx, args));
}

/** One of the player's seasonings, on some servings of a counter, or on all of them (`null`). */
export async function seasonCounter(counterId: string, seasoningKey: string, servings: number | null): Promise<ActionResult> {
  const schema = z.object({ counterId: id, seasoningKey: key, servings: z.number().int().positive().nullable() });
  return perform(schema, { counterId, seasoningKey, servings }, (args) => (ctx) => seasonCounterUseCase(ctx, args));
}

export async function serveDish(stoveId: string, counterId?: string): Promise<ActionResult> {
  return perform(z.object({ stoveId: id, counterId: id.optional() }), { stoveId, counterId }, (args) => (ctx) =>
    serveDishUseCase(ctx, args),
  );
}

export async function cleanStove(stoveId: string): Promise<ActionResult> {
  return perform(stoveArgs, { stoveId }, (args) => (ctx) => cleanStoveUseCase(ctx, args));
}

export async function discardDish(stoveId: string): Promise<ActionResult> {
  return perform(stoveArgs, { stoveId }, (args) => (ctx) => discardDishUseCase(ctx, args));
}

/** `toLevel` is the one the player saw and confirmed. */
export async function upgradeStove(stoveId: string, toLevel: number): Promise<ActionResult> {
  return perform(z.object({ stoveId: id, toLevel: z.literal([2, 3]) }), { stoveId, toLevel }, (args) => (ctx) =>
    upgradeStoveUseCase(ctx, args),
  );
}

/** Turns placed pieces into another model, where they stand: that one, or all the equal ones. `fromKey` and `quantity` are what the player saw. */
export async function swapPieces(input: SwapInput): Promise<ActionResult> {
  return perform(swap, input, (args) => (ctx) => swapPiecesUseCase(ctx, args));
}

export async function discardServings(counterId: string): Promise<ActionResult> {
  return perform(z.object({ counterId: id }), { counterId }, (args) => (ctx) => discardServingsUseCase(ctx, args));
}

// layout / shop
export async function buyFurniture(
  furnitureKey: string,
  x: number,
  y: number,
  rotation: Rotation,
  replacesId?: string,
): Promise<ActionResult> {
  return perform(
    z.object({ furnitureKey: key, ...placementArgs, replacesId: id.optional() }),
    { furnitureKey, x, y, rotation, replacesId },
    (args) => (ctx) => buyFurnitureUseCase(ctx, args),
  );
}

export async function moveFurniture(
  itemId: string,
  x: number,
  y: number,
  rotation: Rotation,
): Promise<ActionResult> {
  return perform(z.object({ itemId: id, ...placementArgs }), { itemId, x, y, rotation }, (args) => (ctx) =>
    moveFurnitureUseCase(ctx, args),
  );
}

export async function sellFurniture(itemId: string): Promise<ActionResult> {
  return perform(z.object({ itemId: id }), { itemId }, (args) => (ctx) => sellFurnitureUseCase(ctx, args));
}

/** Keeps an item in the chest. */
export async function storeFurniture(itemId: string): Promise<ActionResult> {
  return perform(z.object({ itemId: id }), { itemId }, (args) => (ctx) => storeFurnitureUseCase(ctx, args));
}

export async function placeStoredFurniture(
  furnitureKey: string,
  x: number,
  y: number,
  rotation: Rotation,
  replacesId?: string,
): Promise<ActionResult> {
  return perform(
    z.object({ furnitureKey: key, ...placementArgs, replacesId: id.optional() }),
    { furnitureKey, x, y, rotation, replacesId },
    (args) => (ctx) => placeStoredFurnitureUseCase(ctx, args),
  );
}

/** Sells `count` of the `inChest` equal pieces the player saw in the chest. */
export async function sellStoredFurniture(furnitureKey: string, count: number, inChest: number): Promise<ActionResult> {
  return perform(
    z.object({ furnitureKey: key, count: chestCount, inChest: chestCount }),
    { furnitureKey, count, inChest },
    (args) => (ctx) => sellStoredFurnitureUseCase(ctx, args),
  );
}

export async function expandCafe(): Promise<ActionResult> {
  return perform(noArgs, {}, () => (ctx) => expandCafeUseCase(ctx));
}

/** `toLevel` is the comfort level the player saw and confirmed. */
export async function improveComfort(toLevel: number): Promise<ActionResult> {
  return perform(z.object({ toLevel: z.int().min(1).max(100) }), { toLevel }, (args) => (ctx) => improveComfortUseCase(ctx, args));
}

/** Seasoning jars or potions, several at once. */
export async function buySupply(supplyKey: string, count: number): Promise<ActionResult> {
  return perform(z.object({ supplyKey: key, count: z.int().min(1).max(MAX_SUPPLIES_AT_ONCE) }), { supplyKey, count }, (args) => (ctx) =>
    buySupplyUseCase(ctx, args),
  );
}

/** Double XP for the next servings sold. */
export async function buyXpBoost(packKey: string): Promise<ActionResult> {
  return perform(z.object({ packKey: key }), { packKey }, (args) => (ctx) => buyXpBoostUseCase(ctx, args));
}

/** Buys the surface if not owned yet, then applies it. */
export async function applySurface(surfaceKey: string): Promise<ActionResult> {
  return perform(z.object({ surfaceKey: key }), { surfaceKey }, (args) => (ctx) => applySurfaceStyle(ctx, args));
}

// neighbors
export async function setFavoriteNeighbor(neighborId: string, favorite: boolean): Promise<ActionResult> {
  return perform(z.object({ neighborId: id, favorite: z.boolean() }), { neighborId, favorite }, (args) => (ctx) =>
    setFavoriteNeighborUseCase(ctx, args),
  );
}

export async function sendLetter(input: LetterInput): Promise<ActionResult> {
  return perform(letter, input, (args) => (ctx) => sendLetterUseCase(ctx, args));
}

/** Opens a letter from the player's own mailbox. */
export async function readLetter(letterId: string): Promise<ActionResult> {
  return perform(z.object({ letterId: id }), { letterId }, (args) => (ctx) => readLetterUseCase(ctx, args));
}

/** Leaves a present in a neighbor's mailbox. */
export async function sendGift(input: GiftInput): Promise<ActionResult> {
  return perform(gift, input, (args) => (ctx) => sendGiftUseCase(ctx, args));
}

/** Unwraps a present from the player's own mailbox. */
export async function openGift(giftId: string): Promise<ActionResult> {
  return perform(z.object({ giftId: id }), { giftId }, (args) => (ctx) => openGiftUseCase(ctx, args));
}

/** The player saw the notice of the coins given back. */
export async function acknowledgeRefund(): Promise<ActionResult> {
  return perform(noArgs, {}, () => acknowledgeRefundUseCase);
}

// profile
/** How the player and their café are called, and who stands for the player. */
export async function updateProfile(displayName: string, cafeName: string, avatarKey: string): Promise<ActionResult> {
  return perform(
    z.object({ displayName: name, cafeName: name, avatarKey: key }),
    { displayName, cafeName, avatarKey },
    (args) => (ctx) => updateProfileUseCase(ctx, args),
  );
}

// staff / missions
export async function hireWaiter(): Promise<ActionResult> {
  return perform(noArgs, {}, () => (ctx) => hireWaiterUseCase(ctx));
}

export async function claimMission(missionKey: string): Promise<ActionResult> {
  return perform(z.object({ missionKey: key }), { missionKey }, (args) => (ctx) => claimMissionUseCase(ctx, args));
}

export async function claimChallenge(challengeId: string): Promise<ActionResult> {
  return perform(z.object({ challengeId: id }), { challengeId }, (args) => (ctx) => claimChallengeUseCase(ctx, args));
}

/** Missions and challenges. */
export async function claimAllMissions(): Promise<ActionResult> {
  return perform(noArgs, {}, () => (ctx) => claimAllMissionsUseCase(ctx));
}

/** Today's stamp on the loyalty card. */
export async function stampLoyaltyCard(): Promise<ActionResult> {
  return perform(noArgs, {}, () => (ctx) => stampLoyaltyCardUseCase(ctx));
}
