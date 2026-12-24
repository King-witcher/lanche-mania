import type { Recipe } from "@/modules/catalog";
import { UnlockSection, type UnlockSectionProps } from "./unlock-section";
import { recipeTile } from "./unlock-tiles";

/** The dishes just unlocked, one per line: right after earning one, there is time to read about it. */
export function NewDishes({ recipes, ...section }: UnlockSectionProps & { recipes: readonly Recipe[] }) {
  if (recipes.length === 0) return null;

  return (
    <UnlockSection {...section}>
      <ul className="flex flex-col gap-2">
        {recipes.map((recipe) => (
          <li key={recipe.key} className="gm-slot flex items-center gap-3 p-2">
            <span className="grid size-20 shrink-0 place-items-center">{recipeTile(recipe).art}</span>
            <span className="min-w-0 flex-1">
              <span className="gm-title block text-base leading-tight">{recipe.name}</span>
              <span className="mt-0.5 block text-sm leading-snug">{recipe.description}</span>
            </span>
          </li>
        ))}
      </ul>
    </UnlockSection>
  );
}
