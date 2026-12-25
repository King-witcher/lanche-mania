import { COMFORT_LEVELS, findFurniture, findRecipe, findSupply, findSurface } from "@/modules/catalog";
import { itemTile, Picture, recipeTile, supplyTile, type UnlockTile } from "../level-up/unlock-tiles";
import { cx, ui } from "../theme";

/** The dishes and pieces a note is about, with the level of the ones the player does not have yet. */
export function NoteItems({ itemKeys, playerLevel }: { itemKeys: readonly string[]; playerLevel: number }) {
  return (
    <ul className="mt-auto flex flex-wrap justify-center gap-2 pt-2">
      {itemKeys.map(findItem).map(
        (item) =>
          item && (
            <li key={item.tile.key} className="flex w-21 flex-col items-center text-center text-sm leading-tight">
              <span className="grid h-20 place-items-center">{item.tile.art}</span>
              <span className="mt-1 font-bold">{item.tile.name}</span>
              {item.unlockLevel > playerLevel && <span className={cx(ui.muted, "text-xs")}>Nível {item.unlockLevel}</span>}
            </li>
          ),
      )}
    </ul>
  );
}

/** Pictures that only illustrate the text, which already says what they are. */
export function NotePictures({ itemKeys }: { itemKeys: readonly string[] }) {
  return (
    <div aria-hidden className="mt-auto flex flex-wrap justify-center gap-2 pt-2">
      {itemKeys.map((key) => (
        <span key={key} className="grid h-20 w-21 place-items-center">
          {findItem(key)?.tile.art}
        </span>
      ))}
    </div>
  );
}

function findItem(key: string): { tile: UnlockTile; unlockLevel: number } | undefined {
  const recipe = findRecipe(key);
  if (recipe) return { tile: recipeTile(recipe), unlockLevel: recipe.unlockLevel };
  const supply = findSupply(key);
  if (supply) return { tile: supplyTile(supply), unlockLevel: supply.unlockLevel };
  const comfort = COMFORT_LEVELS.find((level) => level.key === key);
  if (comfort) return { tile: { key, name: comfort.name, art: <Picture src={comfort.sprite} /> }, unlockLevel: comfort.unlockLevel };
  const piece = findFurniture(key) ?? findSurface(key);
  return piece && { tile: itemTile(piece), unlockLevel: piece.unlockLevel };
}
