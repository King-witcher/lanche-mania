import type { CafeView } from "@/modules/cafe/client";
import { findFurniture, type FurnitureKind, type StyleLineKey, type SupplyKind, type SurfaceKind } from "@/modules/catalog";
import type { LetterView } from "@/modules/social/client";
import { storedCount } from "./layout-ops";
import { canOffer, type PieceOffer } from "./piece-offer";

export type PanelKind = "menu" | "pantry" | "shop" | "missions" | "neighbors";

/**
 * `lines` shows the same pieces by style line instead of by kind; `staff`, the waiters; `comfort`,
 * the comfort of the whole house; `xp_boost`, the double XP; `event:<key>`, the collection of an event, while it lasts.
 */
export type ShopSection = FurnitureKind | SurfaceKind | SupplyKind | "lines" | "staff" | "expansion" | "comfort" | "xp_boost" | `event:${string}`;

/** What the player is writing to a neighbor: there may be something to lose in it. */
export type Draft =
  /** `replyTo`: the letter being answered, if any. */
  | { kind: "write-letter"; toId: string; replyTo?: LetterView; /** What was already written to them. */ text?: string }
  /** `note`: what was already written to them. */
  | { kind: "give-gift"; toId: string; note?: string };

/** At most one dialog/panel/tooltip is open at a time. */
export type Overlay =
  | { kind: "panel"; panel: PanelKind; shopSection?: ShopSection; shopLine?: StyleLineKey }
  | { kind: "recipes"; stoveId: string }
  | { kind: "stove"; stoveId: string }
  | { kind: "item-tip"; itemId: string }
  /** The right-click menu of an item. */
  | { kind: "item-menu"; itemId: string }
  /** The letters neighbors sent. */
  | { kind: "mailbox" }
  /** One of them, unfolded. The letter itself: read, it may leave a full mailbox. */
  | { kind: "letter"; letter: LetterView }
  | Draft
  /** A present from the mailbox, wrapped or not. */
  | { kind: "gift"; giftId: string }
  /** Confirms the expansion marked beside the room. */
  | { kind: "expansion"; toTier: number }
  /** The player's names and avatar. */
  | { kind: "profile" }
  /** The latest release notes, seen again. */
  | { kind: "whats-new" }
  /** What each level gives, up to the next one. */
  | { kind: "levels" }
  | { kind: "sell"; itemId: string }
  /** What the player put away. */
  | { kind: "chest" }
  /** Sells pieces straight from it. */
  | { kind: "sell-stored"; furnitureKey: string }
  /** Offers the next level of a stove, or other models in place of a piece. */
  | { kind: PieceOffer; itemId: string }
  /** Confirms throwing away the food on a stove or counter. */
  | { kind: "discard"; itemId: string }
  | null;

const DRAFTS: ReadonlySet<string> = new Set<Draft["kind"]>(["write-letter", "give-gift"]);
export const isDraft = (overlay: { kind: string } | null): overlay is Draft => overlay !== null && DRAFTS.has(overlay.kind);

const BESIDE_ITEM: ReadonlySet<string> = new Set<NonNullable<Overlay>["kind"]>(["item-tip", "item-menu"]);
/** Covers the room, unlike the cards that stand next to an item. */
export const coversRoom = (overlay: { kind: string } | null): boolean => overlay !== null && !BESIDE_ITEM.has(overlay.kind);

/** The item was sold, the stove already improved or the room already expanded, on another device: the dialog about it shows nothing. */
export function isMoot(overlay: NonNullable<Overlay>, { items, tier, stored }: Pick<CafeView, "items" | "tier" | "stored">): boolean {
  if (overlay.kind === "expansion") return tier >= overlay.toTier;
  if (overlay.kind === "sell-stored") return storedCount(stored, overlay.furnitureKey) === 0;
  if (overlay.kind === "sell" || overlay.kind === "item-menu") return !items.some((item) => item.id === overlay.itemId);
  if (overlay.kind !== "upgrade" && overlay.kind !== "swap") return false;
  const piece = findFurniture(items.find((item) => item.id === overlay.itemId)?.furnitureKey ?? "");
  return !piece || !canOffer(piece, overlay.kind);
}
