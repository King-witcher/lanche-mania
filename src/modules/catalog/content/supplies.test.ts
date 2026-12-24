import { describe, expect, it } from "vitest";
import { findRecipe, SEASONINGS, seasoningBonus, SUPPLIES, type Seasoning } from "..";

const givesBack = ({ bonusPerServing, servings }: Seasoning) => bonusPerServing * servings;
const of = (course: Seasoning["course"]) => SEASONINGS.filter((seasoning) => seasoning.course === course);

describe("supplies", () => {
  it("have their own key", () => {
    expect(new Set(SUPPLIES.map(({ key }) => key)).size).toBe(SUPPLIES.length);
  });

  it("always pay for themselves when every serving is sold", () => {
    for (const jar of SEASONINGS) expect(givesBack(jar), jar.key).toBeGreaterThan(jar.price.amount);
  });

  it("give back more at each new jar of the same course", () => {
    for (const course of ["savory", "sweet"] as const) {
      const profits = of(course).map((jar) => givesBack(jar) - jar.price.amount);
      expect(profits, course).toEqual([...profits].sort((a, b) => a - b));
      expect(new Set(profits).size, course).toBe(profits.length);
    }
  });

  it("make the sweet jars last longer and give back a larger share", () => {
    const share = (jar: Seasoning) => givesBack(jar) / jar.price.amount;
    expect(Math.min(...of("sweet").map(({ servings }) => servings))).toBeGreaterThan(
      Math.max(...of("savory").map(({ servings }) => servings)),
    );
    expect(Math.min(...of("sweet").map(share))).toBeGreaterThan(Math.max(...of("savory").map(share)));
  });

  it("go best with dishes of their own course, one of them already unlocked, and no dish has two", () => {
    for (const { key, course, unlockLevel, pairsWith } of SEASONINGS) {
      const dishes = pairsWith.map((recipeKey) => findRecipe(recipeKey));
      expect(
        dishes.map((dish) => dish?.course),
        key,
      ).toEqual(pairsWith.map(() => course));
      expect(Math.min(...dishes.map((dish) => dish!.unlockLevel)), key).toBeLessThanOrEqual(unlockLevel);
    }
    const paired = SEASONINGS.flatMap(({ pairsWith }) => pairsWith);
    expect(new Set(paired).size).toBe(paired.length);
  });

  it("go on the drinks they suit, without the extra of the best dishes, and on no other", () => {
    const bonusesOn = (recipeKey: string) =>
      Object.fromEntries(
        SEASONINGS.map((jar) => [jar.key, seasoningBonus(jar, findRecipe(recipeKey)!)]).filter(([, bonus]) => bonus !== 0),
      );
    expect(bonusesOn("milk_shake")).toEqual({ canela: 14, baunilha: 36 });
    expect(bonusesOn("cafe_coado")).toEqual({ canela: 14 });
    expect(bonusesOn("limonada_suica")).toEqual({});
    for (const { key, drinks } of SEASONINGS) for (const drink of drinks) expect(findRecipe(drink)?.course, key).toBe("drink");
  });

  it("add more to the dishes they go best with, and nothing to the other course", () => {
    const [herbs] = of("savory");
    const bonusOn = (recipeKey: string) => seasoningBonus(herbs, findRecipe(recipeKey)!);
    expect(bonusOn("lasanha")).toBe(herbs.bonusPerServing);
    expect(bonusOn("feijoada")).toBeGreaterThan(herbs.bonusPerServing);
    expect(["brigadeiro", "cafe_coado"].map(bonusOn)).toEqual([0, 0]);
  });
});
