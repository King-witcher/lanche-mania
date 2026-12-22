/**
 * Client-safe public API of the kitchen: view types, pure rules to animate
 * countdowns, pt-BR messages and presentational components. Never imports
 * server code; components receive callbacks instead of calling actions.
 */
export type { CounterView, KitchenView, StoveView } from "./application/views";
export { hasCounterFor } from "./domain/counter";
export { isDiscardable, type StoveStatus } from "./domain/stove-status";
export { formatDuration } from "./ui/format-duration";
export {
  cookProgress,
  currentPrepStep,
  msUntilReady,
  msUntilSpoiled,
  rushCostAt,
  stoveStatusAt,
} from "./ui/stove-timing";
export { messages, type KitchenErrorCode } from "./ui/messages";
export { RecipePicker, type RecipePickerProps } from "./ui/recipe-picker/recipe-picker";
export { StovePanel, type StovePanelProps } from "./ui/stove-panel";
