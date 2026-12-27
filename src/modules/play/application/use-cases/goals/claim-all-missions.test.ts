import { expect, it } from "vitest";
import { MISSIONS } from "@/modules/catalog";
import type { ChallengeRecord, MissionRecord } from "@/modules/progression";
import { contextInMemory, NOW } from "../../pipeline/context-in-memory";
import { claimAllMissions } from "./claim-all-missions";

const YESTERDAY = new Date(NOW.getTime() - 86_400_000);

/** Everything claimed before `key`. */
const claimedBefore = (key: string): MissionRecord[] =>
  MISSIONS.slice(
    0,
    MISSIONS.findIndex((mission) => mission.key === key),
  ).map(({ key: missionKey }) => ({
    missionKey,
    progress: 1,
    completedAt: YESTERDAY,
    claimedAt: YESTERDAY,
  }));

const challenge = (id: string, progress: number): ChallengeRecord => ({
  id,
  key: `desafio_${id}`,
  track: "daily",
  size: "easy",
  goal: { type: "serve_customers", count: 10 },
  reward: { coins: 700, premium: 2 },
  progress,
  seen: [],
  endsAt: new Date(NOW.getTime() + 3_600_000),
  completedAt: progress === 10 ? YESTERDAY : null,
  claimedAt: null,
});

it("resgata tudo de uma vez, até o que só ficou pronto pelo XP de outra missão, e cada prêmio tem a sua linha no extrato", async () => {
  const { ctx, player } = contextInMemory({
    // 20 XP a menos que o nível 5, depois da primeira das duas missões prontas.
    xp: { xp: 1_900, level: 4 },
    missions: [
      ...claimedBefore("terceiro_fogao"),
      { missionKey: "terceiro_fogao", progress: 1, completedAt: YESTERDAY, claimedAt: null },
      { missionKey: "cardapio_variado", progress: 6, completedAt: YESTERDAY, claimedAt: null },
      { missionKey: "nivel_cinco", progress: 4, completedAt: null, claimedAt: null },
    ],
    // O caldo já foi feito: a missão dele abre no nível 5 já concluída.
    tallies: [{ eventType: "recipe_cooked", subject: "caldo_verde", total: 1 }],
    challenges: [challenge("feito", 10), challenge("no_meio", 4)],
  });

  await claimAllMissions(ctx);

  expect(player.xp).toEqual({ xp: 1_900 + 100 + 400 + 300, level: 5 });
  expect(player.wallet).toEqual({ coins: 700 + 2_000 + 2_000 + 2_500 + 2_000 + 2_000, premium: 2 + 1 + 3 + 1 + 1 });
  expect(player.ledger.map(({ currency, amount, reason, ref }) => `${reason} ${ref} ${amount} ${currency}`).sort()).toEqual([
    "challenge_reward desafio_feito 2 premium",
    "challenge_reward desafio_feito 700 coins",
    "level_reward level_5 2500 coins",
    "level_reward level_5 3 premium",
    "mission_reward boa_noite 1 premium",
    "mission_reward boa_noite 2000 coins",
    "mission_reward cardapio_variado 2000 coins",
    "mission_reward nivel_cinco 1 premium",
    "mission_reward nivel_cinco 2000 coins",
    "mission_reward terceiro_fogao 1 premium",
    "mission_reward terceiro_fogao 2000 coins",
  ]);
  // O saldo de cada linha é o da linha anterior mais o seu valor.
  const balance = { coins: 0, premium: 0 };
  for (const { currency, amount, balanceAfter } of player.ledger) {
    balance[currency] += amount;
    expect(balanceAfter).toBe(balance[currency]);
  }

  expect(player.missions.filter(({ claimedAt }) => !claimedAt)).toEqual([
    { missionKey: "nivel_seis", progress: 5, completedAt: null, claimedAt: null },
  ]);
  expect(player.challenges.filter(({ claimedAt }) => !claimedAt).map(({ id }) => id)).toEqual(["no_meio"]);
  expect(ctx.notices).toEqual(["2 missões concluídas!"]);
});
