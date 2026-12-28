/**
 * Catalog = static, versioned game content (recipes, furniture, levels,
 * missions...). It is plain data: no I/O, safe on server and client.
 *
 * Keys are stable identifiers stored in the database. Never rename or
 * remove a key that may already be persisted; deprecate it instead.
 */

export type Currency = "coins" | "premium";

export type Price = { currency: Currency; amount: number };

// ---------------------------------------------------------------- recipes

export type RecipeKey = string;

/**
 * What a dish is good at. Every level mixes them, so no recipe is the best
 * at everything: "quick" keeps the counter full while playing, "special"
 * pays the most per serving but runs out soon, "batch" makes many servings
 * (each worth less XP) and holds while the player is away.
 */
export type RecipeStyle = "quick" | "special" | "batch";

/** Which part of a meal it is, for the seasonings and the daily challenges. */
export type Course = "savory" | "sweet" | "drink";

export type Recipe = {
  key: RecipeKey;
  name: string;
  /** One or two short sentences to make the player hungry or smile. No game numbers: they change with balancing. */
  description: string;
  style: RecipeStyle;
  course: Course;
  unlockLevel: number;
  /** Paid in coins when the player chooses the recipe at a stove. */
  cost: number;
  /** How the dish is made (1..4 short steps), Only text, and no screen shows it for now. */
  prepSteps: string[];
  /** Real time the dish stays on the stove, from the moment it is chosen. */
  cookMs: number;
  /** How long the dish waits on the stove once ready before it spoils. */
  freshMs: number;
  /** Portions placed on the counter when the dish is served. */
  servings: number;
  /** Coins a customer pays for one serving. */
  pricePerServing: number;
  /** XP each customer who eats it gives. Chosen dish by dish, so that some are better for XP and others for coins. */
  xpPerServing: number;
  /** `sprite`: dish art under /public, e.g. "/sprites/dishes/cafe_coado.webp"; `color` is the fallback. */
  visual: { color: number; sprite?: string };
};

// ----------------------------------------- style lines ("coleções") and sets

export type StyleLineKey = "caseira" | "moderna" | "bistro" | "retro" | "industrial" | "indiana" | "classica" | "gala" | "jardim";

/** Pieces drawn to go together. It helps to find them in the shop and gives no advantage: mixing is free (GDD §8). */
export type StyleLine = {
  key: StyleLineKey;
  name: string;
  /** A corner of a room set with its pieces, for the shop. */
  photo: string;
  /** The materials and colors all its pieces share. */
  description: string;
};

/** A few pieces of decor that tell something together: having them all counts as one more piece (GDD §6). */
export type DecorSet = {
  key: string;
  name: string;
  pieces: readonly FurnitureKey[];
};

// -------------------------------------------------------------- furniture

/** `wall_decor` hangs on the back walls; every other kind stands on the floor. */
export type FurnitureKind = "stove" | "counter" | "table" | "chair" | "decor" | "wall_decor";

export type FurnitureKey = string;

/** How well a stove cooks (GDD §4). 0 is the plain one everybody starts with; every other model starts at 1. */
export type StoveLevel = 0 | 1 | 2 | 3;

/** Last part of the key of a piece in another color ("verde"). */
export type ColorKey = string;
/** `swatch`: the dot the player chooses it by. */
export type ColorOption = { name: string; swatch: number };
/** On a piece that comes in more than one color. `modelKey` is the piece the shop sells, the same in every color. */
export type PieceColor = ColorOption & { modelKey: string };

export type Furniture = {
  key: FurnitureKey;
  name: string;
  kind: FurnitureKind;
  /** null: a loose piece, with a look of its own. */
  line: StyleLineKey | null;
  unlockLevel: number;
  price: Price;
  /** Footprint in tiles at rotation 0. Rotations 90/270 swap width/depth. Wall pieces are 1 deep. */
  size: { width: number; depth: number };
  /** Only on stoves. `modelKey` is the piece the shop sells, the same however improved it is. */
  stove?: { level: StoveLevel; modelKey: FurnitureKey };
  color?: PieceColor;
  /**
   * `height` (px) is the top of the piece in the scene: hit area, status
   * bubbles and where plates rest. Without `sprite`, the scene draws a box
   * with this color and height. On a wall piece, how high above the floor its
   * top hangs (the wall has 96).
   */
  visual: { color: number; height: number; sprite?: FurnitureSprite };
};

/** `golden`: for the dearest ones. Whoever gets it sees that it is special, and never what it cost. `pearl`: only for trophies. */
export type GiftWrapping = "plain" | "golden" | "pearl";
/** Decor that only comes as a present from a neighbor (GDD §12). */
export type Keepsake = Furniture & { wrapping: Exclude<GiftWrapping, "pearl"> };

/**
 * Isometric art under /public, drawn at 6x the scene scale. The image is as
 * wide as the footprint and ends at its front corner; pieces smaller than
 * their tile (chairs, tables, plants) are centered inside it.
 * `front` is rotation 0 (90 mirrors it); `back` is rotation 180 (270 mirrors
 * it), for pieces whose back looks different (chairs). Defaults to `front`.
 *
 * Wall pieces are flat front views instead, which the scene skews onto the wall:
 * 271 px per tile of wall, trimmed to the drawing and centered in their tiles.
 *
 * `blink`: `front` with some of its lights out, and then the others. Same size as it; the scene alternates them.
 */
export type FurnitureSprite = { front: string; back?: string; blink?: readonly [string, string] };

export type Rotation = 0 | 90 | 180 | 270;

// ------------------------------------------------ floors, walls and doors

type Style = {
  key: string;
  name: string;
  line: StyleLineKey | null;
  unlockLevel: number;
  price: Price;
  /** Who buys one color has them all. */
  color?: PieceColor;
};

export type PaintSurface = Style & {
  kind: "floor" | "wall";
  /**
   * `texture`: flat art under /public that repeats, laid on the room by the
   * scene. Floors: 2x2 tiles seen from above, seamless on every side. Walls:
   * 2 tiles wide and as tall as the wall, seamless left to right. Without it
   * (or when it does not load), the two colors paint the surface.
   */
  visual: { color: number; accent: number; texture?: string };
};

export type DoorStyle = Style & {
  kind: "door";
  /**
   * `sprite`: flat front views under /public, which the scene skews onto the
   * wall (measures in play/ui/scene/door/door-shape.ts). The colors paint
   * the sides the art does not show, and stand in for it when it is missing.
   */
  visual: { color: number; frame: number; edge: number; mat: number; sprite: { leaf: string; frame: string } };
};

/** What covers the whole café: bought once, then swapped freely. */
export type Surface = PaintSurface | DoorStyle;

export type SurfaceKind = Surface["kind"];

// ----------------------------------------------------------------- events

/**
 * Pieces on sale only while an event lasts, from `startsAt` to `endsAt` (GDD
 * §8): a date everybody knows, or anything we come up with. What the player
 * bought stays forever, and while it lasts its pieces count beyond what the room
 * holds (GDD §6). To bring one back, change the dates.
 */
export type EventCollection = {
  key: string;
  name: string;
  /** Its entry in the shop menu. */
  label: string;
  /** `gm-icon-*` class of that entry. */
  icon: string;
  description: string;
  /** ISO dates with the offset of Brasília: "2026-12-23T04:00-03:00". */
  startsAt: string;
  endsAt: string;
  furniture: readonly Furniture[];
  surfaces: readonly Surface[];
  /** Dishes that only go on the fire while it lasts. A batch already started is served and sold as usual. */
  recipes: readonly Recipe[];
  /** What people say in the hall only while it lasts. */
  talk?: EventTalk;
};

// ------------------------------------------------------------ progression

export type LevelReward = { coins: number; premium: number };

/** Double XP for some servings (GDD §7). */
export type XpBoostPack = {
  /** Saved in the ledger: never rename. */
  key: string;
  name: string;
  unlockLevel: number;
  /** Servings it covers, times the player's level. */
  servingsPerLevel: number;
  price: Price;
};

export type Expansion = {
  /** 0 is the starting size. */
  tier: number;
  /** Square café: size x size tiles. */
  size: number;
  unlockLevel: number;
  /** All of them are paid, at most one in each currency. */
  prices: readonly Price[];
};

/** How comfortable the whole house is (GDD §6): bought once, and it holds whatever the furniture. */
export type ComfortLevel = {
  /** For the patch notes. The café only keeps its level. */
  key: string;
  /** 1 is the first one to buy; a new café has none (0). */
  level: number;
  name: string;
  /** Picture under /public. */
  sprite: string;
  /** All it adds, with the levels before it: 0.3 is 30% more. */
  bonus: number;
  unlockLevel: number;
  price: Price;
};

/** One step of the rating of the café (GDD §6). */
export type StarStep = {
  stars: number;
  /** Different dishes on the counters that the customers ask for to give it. */
  dishes: number;
  /** What it adds to the popularity: 0.12 is 12% more. */
  bonus: number;
};

// --------------------------------------------------------------- missions

export type MissionGoal =
  | { type: "cook_recipe"; recipeKey?: RecipeKey; count: number }
  /** Different recipes served at least once. */
  | { type: "cook_variety"; count: number }
  | { type: "serve_customers"; count: number }
  /** Customers served while the café has a high rating (`HIGH_RATING_STARS`). */
  | { type: "serve_with_high_rating"; count: number }
  | { type: "buy_furniture"; kind?: FurnitureKind; count: number }
  /** Seats in the room: a chair only counts at a table, facing it, where the waiter can get to. */
  | { type: "have_seats"; count: number }
  | { type: "place_decor"; count: number }
  | { type: "reach_level"; level: number }
  | { type: "expand_cafe"; tier: number }
  | { type: "hire_waiter"; count: number }
  /** Servings the player put a seasoning on. */
  | { type: "season_servings"; count: number }
  | { type: "use_potions"; count: number }
  /** Different dishes on the counters at the same time. */
  | { type: "have_menu"; count: number }
  /** The house gets to this level of `COMFORT_LEVELS`. */
  | { type: "improve_comfort"; level: number }
  /** The rating of the café gets to this many whole stars. */
  | { type: "reach_stars"; stars: number };

export type Mission = {
  key: string;
  title: string;
  description: string;
  /** The lesson behind the mission: why it helps, in one or two short sentences. */
  tip: string;
  goal: MissionGoal;
  reward: { coins: number; premium: number; xp: number };
  /** It teaches something new after the lessons are over: it opens out of the slots, and the card on the screen comes back for it. */
  guided?: true;
};

// ------------------------------------------------------------- characters

export type CharacterKey = string;

/** Someone who shows up in the hall. No character changes how many customers come, prices or reputation. */
export type Character = {
  /** Also names their pictures: /public/sprites/actors/<key>/<key>_<pose>.webp. */
  key: CharacterKey;
  name: string;
  role: "customer" | "waiter";
  /** One sentence shown to the player; it also sets the voice of their lines. */
  personality: string;
  /** Now and then starts a conversation with somebody across the room; the others only talk to who is close. */
  loud?: true;
  /** Customers come by car or on foot, unless they have their own way. */
  travels?: "bike";
  lines: Partial<Record<CharacterMoment, readonly string[]>>;
};

export type CustomerCharacter = Character & {
  role: "customer";
  /** Dishes that make them more likely to show up, from the earliest unlocked to the latest: three, and for some a fourth from late in the game. */
  favorites: readonly RecipeKey[];
};

/** When a character may say something on their own. `shortMenu`: there is a single dish to choose from; `visit`: who comes because of the high rating (`STAR_VISIT`). */
export type CharacterMoment = "arrive" | "enjoy" | "shortMenu" | "visit";

/** Said besides the usual lines and conversations while an event lasts (GDD §6). */
export type EventTalk = {
  lines: Readonly<Record<CharacterKey, Partial<Record<"arrive" | "enjoy", readonly string[]>>>>;
  dialogues: readonly Dialogue[];
};

/** A character, or anybody with that role. */
export type DialogueSpeaker = CharacterKey | "customer" | "waiter";

export type Dialogue = {
  key: string;
  /** Who starts, and who answers. */
  between: readonly [DialogueSpeaker, DialogueSpeaker];
  /** The two take turns, starting with the first. `{outro}` is the name of who listens. */
  turns: readonly string[];
  /** `feud`: friendly rivalry, the balloons look grumpy. `whisper`: said low, in small faded balloons. */
  tone?: "feud" | "whisper";
  /** Only right after this person left without a word, and never in front of them. */
  about?: CharacterKey;
  /** Only when the one who starts has finished eating and is about to go. */
  farewell?: boolean;
  /** Only outside, between people waiting for a ride; without it, only inside. */
  at?: "curb";
  /** Special between these two: seldom happens, so it never wears out. */
  rare?: boolean;
};
