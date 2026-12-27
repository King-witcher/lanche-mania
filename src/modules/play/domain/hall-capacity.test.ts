import { expectedCustomersPerHour, maxWaitersForLevel } from "@/modules/catalog";
import { customersPerHour, menuReputation } from "@/modules/dining/client";
import { expect, it } from "vitest";

// The catalog cannot read the rules of the hall, so it repeats two of their numbers to size the challenges.
it("os desafios supõem o movimento de um salão com a equipe toda do nível, um prato só e nada na sala", () => {
  for (const level of [1, 12, 40]) {
    const waiters = maxWaitersForLevel(level);
    const hall = { seats: 1_000, waiters, reputation: menuReputation(1), decorPoints: 0, comfortLevel: 0, crowd: 1 };
    expect(expectedCustomersPerHour(level)).toBe(customersPerHour(hall));
  }
});
