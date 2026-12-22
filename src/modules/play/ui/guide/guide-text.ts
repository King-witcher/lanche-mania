import type { FurnitureKind } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";

const NOUNS: Record<FurnitureKind, { one: string; many: string }> = {
  stove: { one: "um fogão", many: "fogões" },
  counter: { one: "um balcão", many: "balcões" },
  table: { one: "uma mesa", many: "mesas" },
  chair: { one: "uma cadeira", many: "cadeiras" },
  decor: { one: "um item de decoração", many: "itens de decoração" },
  wall_decor: { one: "um enfeite de parede", many: "enfeites de parede" },
};

export const oneOf = (kind: FurnitureKind) => NOUNS[kind].one;

/** (chair, 2) -> "Compre mais 2 cadeiras" */
export const buyMore = (kind: FurnitureKind, count: number) =>
  `Compre mais ${count === 1 ? NOUNS[kind].one : `${count} ${NOUNS[kind].many}`}`;

/** (30, "uma mesa") -> "Faltam 30 moedas para uma mesa" */
export const coinsShort = (missing: number, purpose: string) =>
  `${missing === 1 ? "Falta 1 moeda" : `Faltam ${formatCoins(missing)} moedas`} para ${purpose}`;

export const xpShort = (missing: number, level: number) =>
  `${missing === 1 ? "Falta" : "Faltam"} ${formatCoins(missing)} XP para o nível ${level}`;
