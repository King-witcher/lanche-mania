/**
 * Contract between React and the imperative Pixi scene. Pixi-free on
 * purpose: React code imports these types without loading pixi.js.
 */
import type { Rotation } from "@/modules/catalog";
import type { MealView, Mess, Tile, WordsView } from "@/modules/social/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import type { ExpansionOffer } from "../state/expansion-offer";
import type { HallGuest } from "../state/hall-guests";

/** What the scene draws: the own café or a neighbor's (the visit screen builds it from a VisitSnapshot). */
export type SceneSnapshot = Pick<GameSnapshot, "cafe" | "kitchen" | "dining"> & {
  /** Served customers to act out; each id walks in once, however many updates carry it. */
  guests: readonly HallGuest[];
  /** Whose cafés stand in the city around this one. */
  city: readonly SceneNeighbor[];
  /** Players walking around this café right now, its owner included. */
  people: readonly ScenePerson[];
  /** What a visitor may clean. Absent in the player's own café: only neighbors see it. */
  messes?: readonly Mess[];
  /** The mailbox outside has letters to read or presents to open. Absent on a visit: that is the owner's business. */
  hasMail?: boolean;
  /** Marked on the ground beside the room while it can be bought. Absent on a visit. */
  expansion?: SceneExpansion | null;
};

export type SceneExpansion = Pick<ExpansionOffer, "size" | "affordable">;

export type ScenePerson = {
  id: string;
  name: string;
  avatarKey: string;
  /** The one playing on this screen. */
  isMe: boolean;
  /** Their last walk, one tile at a time. x < 0 is the street, outside the door. */
  path: readonly Tile[];
  /** When it ends, on the page's clock (`performance.now()`). */
  arrivesAt: number;
  /** It started moments ago: worth showing from its first tile. */
  isFresh: boolean;
  /** What they ordered moments ago, for a waiter to bring. */
  meal: MealView | null;
  /** What they said and may still be news here, oldest first. */
  words: readonly WordsView[];
  /** Nobody is playing them right now. Never the one playing on this screen. */
  isAway: boolean;
};

export type SceneNeighbor = {
  id: string;
  name: string;
  level: number;
  favorite: boolean;
  /** 0 is the closest lot. */
  lot: number;
  /** The visitor's own café, seen from a neighbor's. */
  home?: boolean;
};

/** Stands for the door where the screen names an item of the scene: it is not furniture, so it has no id of its own. */
export const DOOR_ID = "door";

/** The same for the mailbox outside. */
export const MAILBOX_ID = "mailbox";

/** The same for the character of whoever is playing on this screen. */
export const ME_ID = "me";

/** A mess on the floor also goes by an id of its own; one on a table is part of that table. */
export const messIdOf = ({ slot }: Pick<Mess, "slot">): string => `mess-${slot}`;

export type SceneMode = "play" | "edit" | "place";

export type SceneCell = { x: number; y: number };
/** Canvas CSS pixels, relative to the scene's top-left corner. */
export type ScreenPoint = { x: number; y: number };

export type SceneGhost = {
  furnitureKey: string;
  x: number;
  y: number;
  rotation: Rotation;
  valid: boolean;
  /** A chair that fits, but would not count as a seat. */
  idleChair: boolean;
};

/** A chair's tile, painted on the floor while editing. */
export type SceneSeatMark = SceneCell & { isSeat: boolean };

export type SceneView = {
  mode: SceneMode;
  /** Nothing in it answers the pointer: only the camera moves. */
  lookOnly?: boolean;
  /** Something big is open over the room: what players say there waits to be read. */
  isCovered?: boolean;
  ghost: SceneGhost | null;
  selectedItemId: string | null;
  /** Item drawn faded because its ghost is being moved around. */
  hiddenItemId: string | null;
  seatMarks: readonly SceneSeatMark[];
  /** The door can be clicked, to go home from a neighbor's café. */
  doorIsButton?: boolean;
  /** The mailbox can be clicked: to read letters in the own café, to write one in a neighbor's. */
  mailboxIsButton?: boolean;
  /** The player's own character can be clicked, to speak. */
  meIsButton?: boolean;
  /** Button-like text over stoves that ask for a click, by stove id (a visit: "Limpar"). */
  stoveCalls?: Readonly<Record<string, string>>;
  /** Outline the empty stoves: the player can cook there. Absent while editing, and on a visit, where only the owner cooks. */
  marksFreeStoves?: boolean;
  /** Stoves with a ready or spoiled dish: a drag that starts on one of them empties every other it crosses. */
  sweepable?: ReadonlySet<string>;
  /** Where what the player holds can be used and what it gives there ("+2", "−1 h"), by stove or counter id. */
  offers?: Readonly<Record<string, string>>;
};

/** What the pointer does to the layout in edit and place mode. */
export type SceneEditEvent =
  /** The ghost's top-left tile now follows the pointer here. On a wall, the pointer also picks which wall. */
  | { type: "ghost-move"; cell: SceneCell; rotation?: Rotation }
  | { type: "ghost-confirm" }
  /** A drag picked this item up; `drop` or `grab-cancel` always follows. */
  | { type: "grab"; itemId: string }
  | { type: "drop" }
  | { type: "grab-cancel" }
  /** Right click in the editor: an item, or the ghost (null) while placing. */
  | { type: "rotate"; itemId: string | null };

export type SceneCallbacks = {
  onTileClick: (cell: SceneCell, screen: ScreenPoint) => void;
  /** `itemId` may also be a mess on the floor (`messIdOf`), here and in `onItemHover`, which knows the door (`DOOR_ID`), the mailbox (`MAILBOX_ID`) and the player's character (`ME_ID`) too. */
  onItemClick: (itemId: string, screen: ScreenPoint) => void;
  /** A drag reached one of the `sweepable` stoves. */
  onSweep?: (stoveId: string) => void;
  /** Right click on an item while playing. */
  onItemMenu?: (itemId: string) => void;
  /** The item under the mouse changed; null when there is none. Fingers do not hover. */
  onItemHover?: (itemId: string | null) => void;
  onNeighborClick?: (neighborId: string) => void;
  onDoorClick?: () => void;
  onMailboxClick?: () => void;
  /** The player's own character. */
  onMeClick?: () => void;
  /** The ground of the next expansion. */
  onExpansionClick?: () => void;
  /** The guest paid (or never will on screen): their money now counts. */
  onGuestSettled?: (guestId: string) => void;
  /** The money rises from a customer who has just eaten. */
  onGuestPaid?: () => void;
  /** What another player said had all its time on the screen, with somebody here to read it. */
  onWordsRead?: (lineId: string) => void;
  /** Absent in read-only scenes (a visit). */
  onEdit?: (event: SceneEditEvent) => void;
};

/** Where an item is on screen, in canvas CSS pixels. */
export type ItemScreenBox = { x: number; top: number; bottom: number };

export type FloatTone = "good" | "info";

/** What React may ask of a live scene. */
export type SceneHandle = {
  floatAtItem: (itemId: string, text: string, tone?: FloatTone) => void;
  /** A dish hops from its stove to a counter. */
  flyDish: (stoveId: string, counterId: string, recipeKey: string) => void;
  fitToScreen: () => void;
  /** Changes with the camera: read it every frame to keep something next to the item (or to `DOOR_ID`, `MAILBOX_ID`, `ME_ID` or a mess on the floor). */
  itemScreenBox: (itemId: string) => ItemScreenBox | null;
  /** This chair or, when somebody has it, the closest free one to the item; null when nobody would find a seat now. */
  freeSeatNear: (itemId: string) => string | null;
  /** This player is at a table with a dish on the way or not finished yet. */
  isDining: (personId: string) => boolean;
};
