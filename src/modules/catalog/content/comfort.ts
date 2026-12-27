import type { ComfortLevel } from "../types";

/** What each one adds to the ones before it. The same for all of them: only the price grows, so a new level never takes less time than the one before. */
const BONUS_EACH = 0.05;

/**
 * What makes the house better and better once the room is furnished. For the
 * whole house and not for each piece, so that no style costs customers
 * (docs/decisions/decoracao.md, 2026-12-25). It has no end: the next ones go on
 * at the same pace. None near level 15, 22 or 32 costs much: the expansions do.
 * From level 40 on, with every expansion paid, they are the only big thing to
 * buy, so the price jumps there: otherwise coins would only pile up.
 */
const IN_ORDER: readonly { name: string; art: string; unlockLevel: number; coins: number }[] = [
  { name: "Guardanapo de pano", art: "guardanapo", unlockLevel: 12, coins: 40_000 },
  { name: "Rampa e cardápio em braile", art: "braile", unlockLevel: 15, coins: 100_000 },
  { name: "Ventilador de teto", art: "ventilador", unlockLevel: 18, coins: 200_000 },
  { name: "Wi-Fi grátis", art: "wifi", unlockLevel: 20, coins: 300_000 },
  { name: "Assentos macios", art: "almofada", unlockLevel: 25, coins: 600_000 },
  { name: "Ar-condicionado", art: "ar_condicionado", unlockLevel: 28, coins: 900_000 },
  { name: "Som ambiente", art: "som", unlockLevel: 31, coins: 1_200_000 },
  { name: "Tomada em toda mesa", art: "tomada", unlockLevel: 34, coins: 1_500_000 },
  { name: "Cantinho das crianças", art: "criancas", unlockLevel: 37, coins: 1_900_000 },
  { name: "Banheiro de novela", art: "banheiro", unlockLevel: 40, coins: 3_500_000 },
  { name: "Conforto de hotel", art: "hotel", unlockLevel: 43, coins: 4_200_000 },
  { name: "Cafezinho de cortesia", art: "cafezinho", unlockLevel: 46, coins: 5_000_000 },
  { name: "Música ao vivo", art: "musica", unlockLevel: 49, coins: 5_900_000 },
  { name: "Reserva de mesa", art: "reserva", unlockLevel: 52, coins: 6_800_000 },
  { name: "Manobrista", art: "manobrista", unlockLevel: 55, coins: 7_800_000 },
  { name: "Tapete vermelho", art: "tapete", unlockLevel: 58, coins: 9_000_000 },
];

export const COMFORT_LEVELS: readonly ComfortLevel[] = IN_ORDER.map(({ name, art, unlockLevel, coins }, i) => ({
  key: art,
  level: i + 1,
  name,
  sprite: `/sprites/comfort/${art}.webp`,
  // Whole hundredths: 3 × 0.05 is not 0.15 in a computer.
  bonus: Math.round((i + 1) * BONUS_EACH * 100) / 100,
  unlockLevel,
  price: { currency: "coins", amount: coins },
}));

export function findComfort(level: number): ComfortLevel | undefined {
  return COMFORT_LEVELS.find((comfort) => comfort.level === level);
}
