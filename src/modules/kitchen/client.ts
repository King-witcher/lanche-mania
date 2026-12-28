/**
 * Client-safe public API of the kitchen: view types, pure rules to animate
 * countdowns, pt-BR messages and presentational components. Never imports
 * server code; components receive callbacks instead of calling actions.
 */
export type { CounterView, KitchenView, StoveView } from "./application/views";
export { counterFor, hasCounterFor } from "./domain/counter";
export { quantityOf, type Pantry } from "./domain/pantry";
export { bonusIfSeasoned, counterWorth, seasoningOn } from "./domain/seasoning";
export { isDiscardable, type StoveStatus } from "./domain/stove-status";
export { formatDuration } from "./ui/format-duration";
export {
  cookProgress,
  msUntilReady,
  msUntilSpoiled,
  potionSavingAt,
  rushCostAt,
  stoveStatusAt,
} from "./ui/stove-timing";
export { messages, type KitchenErrorCode } from "./ui/messages";
export type { EventDish } from "./ui/recipe-picker/event-dish";
export { RecipePicker, type RecipePickerProps } from "./ui/recipe-picker/recipe-picker";
export { SeasoningRow } from "./ui/seasoning-row";
export { StovePanel, type StovePanelProps } from "./ui/stove-panel";
