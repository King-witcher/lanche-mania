import { describe, expect, it } from "vitest";
import { DomainError } from "@/shared/kernel";
import { addDish, canAccept, chooseCounterFor, discardServings, emptyCounter, hasCounterFor, takeServings } from "./counter";
import type { Dish } from "./dish";

const t0 = new Date("2026-12-21T12:00:00Z");
const t1 = new Date("2026-12-21T13:00:00Z");
const coffee: Dish = { recipeKey: "cafe_coado", servings: 10, pricePerServing: 2 };
const cake: Dish = { recipeKey: "bolo_de_cenoura", servings: 50, pricePerServing: 4 };

describe("counter", () => {
  it("stacks servings of the same dish and keeps the first fill time", () => {
    const once = addDish(emptyCounter("c1"), coffee, t0);
    const twice = addDish(once, coffee, t1);
    expect(twice).toMatchObject({ recipeKey: "cafe_coado", servings: 20, filledAt: t0 });
    expect(canAccept(twice, cake)).toBe(false);
    expect(() => addDish(twice, cake, t1)).toThrow(DomainError);
  });

  it("empties itself when the last serving is taken", () => {
    const counter = addDish(emptyCounter("c1"), coffee, t0);
    expect(takeServings(counter, 4, "seasoned").servings).toBe(6);
    expect(takeServings(counter, 10, "seasoned")).toEqual(emptyCounter("c1"));
    expect(() => takeServings(counter, 11, "seasoned")).toThrow(DomainError);
  });

  it("throws away all its servings, but only if it has some", () => {
    const counter = addDish(emptyCounter("c1"), coffee, t0);
    expect(discardServings(counter)).toEqual(emptyCounter("c1"));
    expect(() => discardServings(emptyCounter("c1"))).toThrow("kitchen.counter_empty");
  });

  it("prefers a counter with the same dish, then the first empty one", () => {
    const withCake = addDish(emptyCounter("a"), cake, t0);
    const withCoffee = addDish(emptyCounter("b"), coffee, t0);
    const empty = emptyCounter("c");
    expect(chooseCounterFor([withCake, empty, withCoffee], coffee).id).toBe("b");
    expect(chooseCounterFor([withCake, empty], coffee).id).toBe("c");
    expect(() => chooseCounterFor([withCake], coffee)).toThrow("kitchen.no_counter_available");
    expect(hasCounterFor([withCake], coffee.recipeKey)).toBe(false);
    expect(hasCounterFor([withCake], cake.recipeKey)).toBe(true);
  });
});
