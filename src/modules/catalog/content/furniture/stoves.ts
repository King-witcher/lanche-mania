import type { Furniture, StoveLevel, StyleLineKey } from "../../types";
import { STOVE_LEVELS } from "../stove-levels";

/** What the shop sells is level 1; the other two come from improving it. */
type ModelLevel = Exclude<StoveLevel, 0>;

/**
 * A stove the player improves in place. Every model cooks alike at the same
 * level: the style is free, only the level is power.
 */
type StoveModel = {
  key: string;
  name: string;
  /** null: its look is its own, and matches no collection. */
  line: StyleLineKey | null;
  /** Level that puts it on sale. */
  unlockLevel: number;
  /** Coins put into it to have each level, all in all: the first one is what the shop asks. */
  invested: Record<ModelLevel, number>;
  color: number;
  /** Top of the cooking surface; the back panel of level 3 stands behind it. */
  height: number;
};

/** The one everybody starts with. It does not improve: it is swapped for a model. */
const PLAIN_STOVE: Furniture = {
  key: "fogao_simples",
  name: "Fogão simples",
  kind: "stove",
  line: null,
  unlockLevel: 4,
  price: { currency: "coins", amount: 2_000 },
  size: { width: 1, depth: 1 },
  stove: { level: 0, modelKey: "fogao_simples" },
  visual: { color: 0x9aa5b1, height: 34, sprite: { front: "/sprites/furniture/fogao_simples_1.webp" } },
};

const MODELS: readonly StoveModel[] = [
  {
    key: "fogao_industrial",
    name: "Fogão industrial",
    line: "industrial",
    unlockLevel: 9,
    invested: { 1: 4_500, 2: 19_500, 3: 79_500 },
    color: 0x3f424b,
    height: 40,
  },
  {
    key: "fogao_retro",
    name: "Fogão retrô",
    line: "retro",
    unlockLevel: 14,
    invested: { 1: 9_000, 2: 24_000, 3: 84_000 },
    color: 0x5cc4b8,
    height: 43,
  },
  {
    key: "fogao_tandoor",
    name: "Forno tandoor",
    line: "indiana",
    unlockLevel: 23,
    invested: { 1: 15_000, 2: 30_000, 3: 90_000 },
    color: 0xca5834,
    height: 41,
  },
  {
    key: "fogao_esmaltado",
    name: "Fogão esmaltado",
    line: null,
    unlockLevel: 23,
    invested: { 1: 25_000, 2: 40_000, 3: 100_000 },
    color: 0x2f6b4f,
    height: 43,
  },
  {
    key: "fogao_gala",
    name: "Fogão de gala",
    line: "gala",
    unlockLevel: 26,
    invested: { 1: 32_000, 2: 47_000, 3: 107_000 },
    color: 0x27365f,
    height: 43,
  },
];

/** Persisted, like every key: level 1 keeps the key of the model. */
const keyAt = ({ key }: StoveModel, level: ModelLevel) => (level === 1 ? key : `${key}_${level}`);

const stoveAt =
  (level: ModelLevel) =>
  (model: StoveModel): Furniture => ({
    key: keyAt(model, level),
    name: level === 1 ? model.name : `${model.name} nível ${level}`,
    kind: "stove",
    line: model.line,
    unlockLevel: Math.max(model.unlockLevel, STOVE_LEVELS[level].unlockLevel),
    price: { currency: "coins", amount: model.invested[level] },
    size: { width: 1, depth: 1 },
    stove: { level, modelKey: model.key },
    visual: {
      color: model.color,
      height: model.height,
      sprite: { front: `/sprites/furniture/${model.key}_${level}.webp` },
    },
  });

export const STOVES: readonly Furniture[] = [PLAIN_STOVE, ...MODELS.map(stoveAt(1))];

/** Never on sale: a stove gets here by being improved. Their price is everything put into them, so selling refunds half of it all. */
export const UPGRADED_STOVES: readonly Furniture[] = [...MODELS.map(stoveAt(2)), ...MODELS.map(stoveAt(3))];
