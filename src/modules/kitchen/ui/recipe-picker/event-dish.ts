import type { Recipe } from "@/modules/catalog";

/** A dish that only goes on the fire for some days. */
export type EventDish = {
  recipe: Recipe;
  /** `gm-icon-*` class of its event. */
  icon: string;
  /** The last day: "6 de janeiro". */
  until: string;
};
