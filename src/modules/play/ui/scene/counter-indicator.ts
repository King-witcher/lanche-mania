import { Container, Graphics, type Text } from "pixi.js";
import { findRecipe } from "@/modules/catalog";
import type { CounterView } from "@/modules/kitchen/client";
import { SCENE_COLORS } from "./colors";
import { dishView } from "./dish-art";
import type { Point } from "./iso";
import { sceneText } from "./text-style";

/** Dish on top of a counter plus a servings badge; hidden while empty. */
export class CounterIndicator {
  readonly container = new Container();
  private readonly dish = new Container();
  private readonly badge = new Graphics();
  private readonly count: Text;
  private shown = "";

  constructor(anchor: Point) {
    this.container.position.set(anchor.x, anchor.y);
    this.container.eventMode = "none";
    this.count = sceneText("", 10, 0xffffff);
    this.count.position.set(16, -20);
    this.container.addChild(this.dish, this.badge, this.count);
  }

  update(counter: CounterView): void {
    const key = `${counter.recipeKey}:${counter.servings}`;
    if (key === this.shown) return;
    this.shown = key;

    const recipe = counter.recipeKey ? findRecipe(counter.recipeKey) : undefined;
    this.container.visible = recipe !== undefined && counter.servings > 0;
    if (!recipe) return;

    for (const child of this.dish.removeChildren()) child.destroy();
    const dish = dishView(recipe.key, 30);
    dish.position.set(0, -8);
    this.dish.addChild(dish);
    this.badge.clear().roundRect(4, -28, 24, 16, 8).fill(SCENE_COLORS.terracotta).stroke({ width: 2, color: SCENE_COLORS.text });
    this.count.text = `${counter.servings}`;
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
