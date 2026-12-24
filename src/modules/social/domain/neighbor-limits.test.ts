import { describe, expect, it } from "vitest";
import {
  HELPS_PER_NEIGHBOR,
  NEIGHBOR_WINDOW_MS,
  neighborAppetite,
  neighborHelpReward,
  XP_PER_NEIGHBOR_SERVING,
} from "@/modules/catalog";
import { addMs, HOUR } from "@/shared/kernel";
import { type Favor, helpTimes, ratingTimes } from "./neighbor-action";
import { appetiteAllowance, helpAllowance, planHelp, planOrder, ratingAllowance, type Allowance } from "./neighbor-limits";

const now = new Date("2026-01-01T12:00:00Z");
const ago = (ms: number) => addMs(now, -ms);
const allowance = (left: number, refillAt: Date | null = null): Allowance => ({ max: 10, left, refillAt });

describe("appetiteAllowance", () => {
  it("um pedido de exatamente 24 h atrás já voltou; um 1 ms mais novo ainda conta", () => {
    const expired = appetiteAllowance(1, [{ servings: 2, at: ago(NEIGHBOR_WINDOW_MS) }], now);
    expect(expired).toEqual({ max: neighborAppetite(1), left: neighborAppetite(1), refillAt: null });

    const stillIn = appetiteAllowance(1, [{ servings: 2, at: ago(NEIGHBOR_WINDOW_MS - 1) }], now);
    expect(stillIn.left).toBe(neighborAppetite(1) - 2);
  });

  it("o máximo é o apetite do nível e o que sobra nunca fica negativo", () => {
    const level = 3;
    const max = neighborAppetite(level);
    const orders = [
      { servings: max, at: ago(2 * HOUR) },
      { servings: 3, at: ago(HOUR) },
    ];
    expect(appetiteAllowance(level, orders, now)).toMatchObject({ max, left: 0 });
  });

  it("refillAt é o pedido mais antigo da janela + 24 h, e null sem nada usado", () => {
    expect(appetiteAllowance(1, [], now).refillAt).toBeNull();

    const oldest = ago(20 * HOUR);
    const orders = [
      { servings: 1, at: ago(2 * HOUR) },
      { servings: 1, at: oldest },
      { servings: 1, at: ago(30 * HOUR) }, // fora da janela, não conta
    ];
    expect(appetiteAllowance(1, orders, now).refillAt).toEqual(addMs(oldest, NEIGHBOR_WINDOW_MS));
  });
});

describe("helpAllowance", () => {
  it("conta só as ajudas da janela até o limite por vizinho", () => {
    const inWindow = Array.from({ length: HELPS_PER_NEIGHBOR }, (_, i) => ago((i + 1) * HOUR));
    const full = helpAllowance([...inWindow, ago(NEIGHBOR_WINDOW_MS)], now);
    expect(full).toEqual({
      max: HELPS_PER_NEIGHBOR,
      left: 0,
      refillAt: addMs(ago(HELPS_PER_NEIGHBOR * HOUR), NEIGHBOR_WINDOW_MS),
    });

    expect(helpAllowance([ago(HOUR)], now).left).toBe(HELPS_PER_NEIGHBOR - 1);
  });
});

describe("planOrder", () => {
  it("cobra porções × preço e dá XP ao visitante e ao dono por porção", () => {
    expect(planOrder(3, 12, 100, allowance(3))).toEqual({
      servings: 3,
      coins: 3 * 12,
      visitorXp: 3 * XP_PER_NEIGHBOR_SERVING,
      hostXp: 3 * XP_PER_NEIGHBOR_SERVING,
    });
  });

  it("rejeita porções zero ou fracionadas", () => {
    expect(() => planOrder(0, 12, 100, allowance(5))).toThrow("social.invalid_servings");
    expect(() => planOrder(1.5, 12, 100, allowance(5))).toThrow("social.invalid_servings");
  });

  it("sem apetite não pede; pedir mais do que sobra também não", () => {
    expect(() => planOrder(1, 12, 100, allowance(0, addMs(now, HOUR)))).toThrow("social.appetite_exhausted");
    expect(() => planOrder(3, 12, 100, allowance(2))).toThrow("social.appetite_exceeded");
  });

  it("leva no máximo metade do balcão, para sobrar comida aos clientes do dono", () => {
    expect(planOrder(5, 12, 11, allowance(20)).servings).toBe(5);
    expect(() => planOrder(6, 12, 11, allowance(20))).toThrow("social.counter_share");
    expect(() => planOrder(1, 12, 1, allowance(20))).toThrow("social.counter_share");
  });
});

describe("planHelp", () => {
  it("dá a recompensa do nível enquanto há ajudas e bloqueia no limite", () => {
    expect(planHelp(4, allowance(1))).toEqual(neighborHelpReward(4));
    expect(() => planHelp(4, allowance(0, addMs(now, HOUR)))).toThrow("social.help_limit");
  });
});

describe("ratingAllowance", () => {
  it("volta 24 h depois, e não gasta as ajudas (nem o contrário)", () => {
    const favors: Favor[] = [
      { kind: "rating", at: ago(HOUR) },
      { kind: "help_clean", at: ago(2 * HOUR) },
    ];
    expect(ratingAllowance(ratingTimes(favors), now)).toMatchObject({ left: 0, refillAt: addMs(ago(HOUR), NEIGHBOR_WINDOW_MS) });
    expect(helpAllowance(helpTimes(favors), now).left).toBe(HELPS_PER_NEIGHBOR - 1);
    expect(ratingAllowance([ago(NEIGHBOR_WINDOW_MS)], now).left).toBe(1);
  });
});
