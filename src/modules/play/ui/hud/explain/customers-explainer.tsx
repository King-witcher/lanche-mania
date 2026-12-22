import {
  CUSTOMERS_PER_SEAT_PER_HOUR,
  DECOR_BONUS_PER_POINT,
  MAX_DECOR_BONUS,
  REPUTATION_FLOOR_FACTOR,
  REPUTATION_LOSS_MISSED,
  WAITER_CAPACITY_PER_HOUR,
} from "@/modules/dining/client";
import type { SeatProblem } from "@/modules/cafe/client";
import { maxWaitersForLevel } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { formatDecimal, formatFactor, formatPercent, formatReputation } from "../../format";
import { ExplainRow, ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";
import { hallFacts } from "../../state/hall-facts";

const perHour = (value: number) => `${formatDecimal(value)}/h`;
const plural = (count: number, one: string, many: string) => `${formatCoins(count)} ${count === 1 ? one : many}`;

/** How "clientes/h" is computed (GDD §6), with the player's own numbers. */
export function CustomersExplainer({ snapshot }: { snapshot: GameSnapshot }) {
  const facts = hallFacts(snapshot);
  const { cafe, dining } = snapshot;

  return (
    <>
      <ExplainTitle>Clientes por hora</ExplainTitle>
      <ExplainText>Os clientes chegam o tempo todo, mesmo com você fora do jogo. A conta é:</ExplainText>
      <div className="mt-2">
        <ExplainRow
          label={`Lugares: ${facts.seats}`}
          detail={`cadeiras viradas para uma mesa, com passagem × ${CUSTOMERS_PER_SEAT_PER_HOUR} clientes/h`}
          value={perHour(facts.baseDemand)}
        />
        <ExplainRow
          label={`Reputação: ${formatReputation(dining.reputation)}`}
          detail={`0% traz só ${formatPercent(REPUTATION_FLOOR_FACTOR)} dos clientes; 100% traz todos`}
          value={`× ${formatFactor(facts.reputationFactor)}`}
        />
        <ExplainRow
          label={`Decoração: ${cafe.decorScore} ${cafe.decorScore === 1 ? "ponto" : "pontos"}`}
          detail={`móveis e porta: +${formatPercent(DECOR_BONUS_PER_POINT)} por ponto, até +${formatPercent(MAX_DECOR_BONUS)}`}
          value={`× ${formatFactor(1 + facts.decorBonus)}`}
        />
        <ExplainRow label="Procura" value={perHour(facts.demand)} strong />
        <ExplainRow
          label={`Garçons: ${dining.waiters.length}`}
          detail={`cada um atende até ${WAITER_CAPACITY_PER_HOUR} clientes/h`}
          value={`até ${perHour(facts.waiterCapacity)}`}
        />
        <ExplainRow
          label="Clientes por hora"
          detail={facts.limitedBy === "waiters" ? "limitado pelos garçons" : "limitado pela procura"}
          value={`${formatCoins(Math.round(facts.flow))}/h`}
          strong
        />
      </div>

      <ChairProblemTips problems={facts.chairProblems} />
      {facts.limitedBy === "waiters" && (
        <ExplainTip tone="warning">
          Os garçons estão no limite.{" "}
          {dining.waiters.length < maxWaitersForLevel(snapshot.progress.level)
            ? "Contrate mais em Equipe para atender a procura."
            : "A equipe já está completa para o seu nível: suba de nível para contratar mais."}
        </ExplainTip>
      )}
      {facts.flow > 0 &&
        (facts.servingsOnCounters === 0 ? (
          <ExplainTip tone="warning">
            O balcão está vazio: cada cliente que chegar vai embora sem comer e a reputação cai{" "}
            {formatDecimal(REPUTATION_LOSS_MISSED)}.
          </ExplainTip>
        ) : (
          facts.foodLastsMs !== null && (
            <ExplainTip>
              {plural(facts.servingsOnCounters, "porção", "porções")} no balcão: dá para cerca de{" "}
              {formatDuration(facts.foodLastsMs)} neste ritmo. Depois disso, quem chegar vai embora.
            </ExplainTip>
          )
        ))}
      <ExplainText>Para mais clientes: mais cadeiras encostadas em mesas, mais decoração e reputação alta.</ExplainText>
    </>
  );
}

const CHAIR_PROBLEM_TIP: Record<SeatProblem, (n: number) => string> = {
  no_table: (n) =>
    `${plural(n, "cadeira não encosta", "cadeiras não encostam")} em nenhuma mesa. Encoste no lado de uma mesa (não na diagonal).`,
  not_facing: (n) =>
    `${plural(n, "cadeira está virada", "cadeiras estão viradas")} para o lado errado. Clique na cadeira, escolha “Mover, girar ou vender” e gire até ficar de frente para a mesa.`,
  no_access: (n) =>
    `${plural(n, "cadeira não tem", "cadeiras não têm")} passagem: o garçom precisa de um caminho livre do balcão até o lado da cadeira ou da mesa.`,
};

/** One warning per reason a chair is not a seat; each says how to fix it. */
function ChairProblemTips({ problems }: { problems: Record<SeatProblem, number> }) {
  const entries = (Object.keys(CHAIR_PROBLEM_TIP) as SeatProblem[]).filter((problem) => problems[problem] > 0);
  return entries.map((problem) => (
    <ExplainTip key={problem} tone="warning">
      {CHAIR_PROBLEM_TIP[problem](problems[problem])} Até lá, não conta como lugar.
    </ExplainTip>
  ));
}
