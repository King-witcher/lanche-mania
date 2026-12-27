/**
 * Why a balance changed. Stored in `economy.ledger_entries.reason`, so
 * values are persisted: add new ones freely, never rename existing ones.
 *
 * - start              initial balance of a new wallet
 * - recipe_cost        recipe chosen at a stove (debit)
 * - customers          customers paying for servings (credit)
 * - furniture_purchase furniture bought (debit)
 * - furniture_refund   furniture sold back, 50% of the price (credit)
 * - stove_upgrade      stove improved to its next level (debit)
 * - expansion          café expansion (debit)
 * - comfort            comfort of the whole house improved (debit)
 * - station_refund     what a counter cost above the plain one, given back once when stations left the game (credit)
 * - price_refund       what furniture and comfort cost above their new price, given back once when they got cheaper (credit)
 * - surface_purchase   floor, wall or door bought (debit)
 * - waiter_hire        waiter hired (debit)
 * - rush               premium spent to finish a dish instantly (debit)
 * - xp_boost           premium spent on double XP for the next servings (debit)
 * - supply_purchase    seasoning or potion bought (debit)
 * - level_reward       reward for reaching a level (credit)
 * - mission_reward     reward for claiming a mission (credit)
 * - challenge_reward   reward for claiming a challenge: daily, with a deadline or special (credit)
 * - daily_stamp        reward for the place of the day on the scratch card, once a loyalty card (credit)
 * - star_visit         left by who came because of the high rating (credit)
 * - neighbor_order     visitor paying for servings eaten at a neighbor's café (debit)
 * - neighbor_sale      host receiving what a visiting neighbor paid (credit)
 * - neighbor_help      reward for helping a neighbor's kitchen (credit)
 * - neighbor_gift      present sent to a neighbor (debit)
 */
export type LedgerReason =
  | "start"
  | "recipe_cost"
  | "customers"
  | "furniture_purchase"
  | "furniture_refund"
  | "stove_upgrade"
  | "expansion"
  | "comfort"
  | "station_refund"
  | "price_refund"
  | "surface_purchase"
  | "waiter_hire"
  | "rush"
  | "xp_boost"
  | "supply_purchase"
  | "level_reward"
  | "mission_reward"
  | "challenge_reward"
  | "daily_stamp"
  | "star_visit"
  | "neighbor_order"
  | "neighbor_sale"
  | "neighbor_help"
  | "neighbor_gift";
