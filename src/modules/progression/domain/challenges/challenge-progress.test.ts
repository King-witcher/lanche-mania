import { describe, expect, it } from "vitest";
import type { ChallengeGoal } from "@/modules/catalog";
import { HOUR } from "@/shared/kernel";
import type { ProgressEvent, WorldFacts } from "../missions";
import { advance, lateEvents, NOT_STARTED, startingState, type ChallengeState } from "./challenge-progress";

const TODAY = 20_000;
const FACTS: WorldFacts = { level: 9, seats: 4, expansionTier: 1, dishesOnCounters: 0, comfortLevel: 0, stars: 3, furnitureKeys: [] };
const after = (goal: ChallengeGoal, events: ProgressEvent[], state: ChallengeState = NOT_STARTED) =>
  advance(goal, state, events, FACTS, TODAY);

const served = (count: number): ProgressEvent => ({ type: "customers_served", count });
const withChoice = (dishes: number, count: number): ProgressEvent => ({ type: "served_with_choice", dishes, count });
const sold = (recipeKey: string, count: number, coins = 0): ProgressEvent => ({ type: "dish_sold", recipeKey, count, coins });

describe("advance", () => {
  it("counts only the dish it asks for, and stops at the target", () => {
    const goal = { type: "sell_dish", recipeKey: "coxinha", count: 50 } as const;
    expect(after(goal, [sold("coxinha", 30), sold("pudim", 90)]).progress).toBe(30);
    expect(after(goal, [sold("coxinha", 300)]).progress).toBe(50);
  });

  it("só conta os clientes que tinham para escolher pelo menos os pratos que o desafio pede", () => {
    const goal = { type: "serve_with_choice", dishes: 4, count: 100 } as const;
    expect(after(goal, [served(90), withChoice(3, 30), withChoice(4, 20), withChoice(5, 40)]).progress).toBe(60);
  });

  it("counts each different dish once, across actions", () => {
    const goal = { type: "sell_different", course: "sweet", count: 3 } as const;
    const first = after(goal, [sold("pudim", 5), sold("coxinha", 5), sold("brigadeiro", 1)]);
    expect(first.progress).toBe(2);
    expect(after(goal, [sold("pudim", 5)], first)).toBe(first);
    expect(after(goal, [sold("bolo_de_cenoura", 1)], first).progress).toBe(3);
  });

  it("takes one visit a day to the neighbors, however many orders", () => {
    const goal = { type: "visit_neighbors", count: 4 } as const;
    const visits: ProgressEvent[] = Array.from({ length: 6 }, () => ({ type: "ate_at_neighbor", servings: 1 }));
    const today = after(goal, visits);
    expect(today.progress).toBe(1);
    expect(advance(goal, today, visits, FACTS, TODAY + 1).progress).toBe(2);
  });

  it("leaves quick dishes out of a festival", () => {
    const goal = { type: "cook_different", minCookMs: HOUR, count: 6 } as const;
    const cooked = (recipeKey: string): ProgressEvent => ({ type: "recipe_cooked", recipeKey, count: 1 });
    expect(after(goal, ["cafe_coado", "misto_quente", "tapioca", "coxinha"].map(cooked)).progress).toBe(2);
  });

  it("asks for one of each course", () => {
    const goal = { type: "sell_every_course", count: 3 } as const;
    const lunch = after(goal, [sold("coxinha", 5), sold("lasanha", 5), sold("suco_de_laranja", 1)]);
    expect(lunch.progress).toBe(2);
    expect(after(goal, [sold("pudim", 1)], lunch).progress).toBe(3);
  });

  it("conta as peças diferentes de uma coleção que o jogador já tem, enquanto ele as tiver", () => {
    const goal = { type: "line_pieces", line: "retro", count: 5 } as const;
    const has = (furnitureKeys: string[]) => ({ ...FACTS, furnitureKeys });
    const owned = ["mesa_retro", "cadeira_retro", "cadeira_retro", "relogio_retro", "vaso_planta"];
    const start = startingState(goal, owned);
    expect(start.progress).toBe(3);
    expect(advance(goal, start, [], has([...owned, "jukebox"]), TODAY).progress).toBe(4);
    expect(advance(goal, start, [], has(["mesa_retro"]), TODAY).progress).toBe(1);
  });

  it("after the deadline takes only what the hall did by itself", () => {
    const events: ProgressEvent[] = [served(5), { type: "ate_at_neighbor", servings: 3 }, { type: "neighbor_helped" }, withChoice(4, 5)];
    expect(lateEvents(events)).toEqual([served(5), withChoice(4, 5)]);
  });

  it("is the same state when nothing it cares about happened", () => {
    const state = { progress: 10, seen: [] };
    expect(after({ type: "earn_coins", count: 500 }, [served(3), withChoice(5, 3)], state)).toBe(state);
  });
});
