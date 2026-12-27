import { decorGroupOf } from "@/modules/cafe/client";
import { levelForWaiters, maxWaitersForLevel, type FurnitureKind } from "@/modules/catalog";
import { seatsForWaiters } from "@/modules/dining/client";
import { DECOR_NOUNS } from "./decor-nouns";

type Team = { waiters: number; level: number };

/** Why the room takes no more of these, and what to do about it. */
export function roomFullText(kind: FurnitureKind, limit: number, { waiters, level }: Team): string {
  const { article, noun } = DECOR_NOUNS[decorGroupOf(kind)];
  const [one, another] = article === "as" ? ["uma", "outra"] : ["um", "outro"];
  const followsTeam = kind === "chair" || kind === "table";
  if (!followsTeam) return `Cabem até ${limit} ${noun} na sala. Guarde ${one} no baú para pôr ${another}.`;
  const team = `${waiters} ${waiters === 1 ? "garçom" : "garçons"}`;
  const hire = waiters < maxWaitersForLevel(level) ? "Contrate mais um garçom ou guarde" : "Guarde";
  return `Com ${team}, cabem até ${limit} ${noun} na sala. ${hire} ${one} no baú para pôr ${another}.`;
}

/** Said before buying a chair nobody would look after. It never stops the purchase: a table may just look better complete. */
export function idleChairText(seats: number, waiters: number): string | null {
  const attended = seatsForWaiters(waiters);
  if (seats < attended) return null;
  const isTeamComplete = levelForWaiters(waiters + 1) === null;
  return `Seus garçons já cuidam de ${attended} lugares: esta cadeira ${isTeamComplete ? "é só pela beleza" : "só traz clientes com mais um garçom"}.`;
}
