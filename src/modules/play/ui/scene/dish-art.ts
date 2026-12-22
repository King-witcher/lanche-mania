import { Graphics, Sprite, type Container } from "pixi.js";
import { findRecipe } from "@/modules/catalog";
import { SCENE_COLORS } from "./colors";
import { spriteTexture } from "./sprites";

/** A dish about `width` px wide, centered on (0, 0): the recipe's art, or a plate in its color. */
export function dishView(recipeKey: string | null, width: number): Container {
  const recipe = recipeKey ? findRecipe(recipeKey) : undefined;
  const texture = spriteTexture(recipe?.visual.sprite);
  if (texture) {
    const sprite = new Sprite({ texture, anchor: 0.5 });
    sprite.scale.set(width / Math.max(texture.width, texture.height));
    return sprite;
  }
  const plate = new Graphics()
    .ellipse(0, 0, width / 2, width / 4)
    .fill(0xffffff)
    .stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.5 })
    .ellipse(0, -width / 14, width * 0.29, width * 0.14)
    .fill(recipe?.visual.color ?? SCENE_COLORS.terracotta);
  return plate;
}
