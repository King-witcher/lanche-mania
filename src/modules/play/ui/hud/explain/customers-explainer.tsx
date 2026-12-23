import Image from "next/image";
import { formatStars, SEATS_PER_WAITER } from "@/modules/dining/client";
import { completeSets, type SeatProblem } from "@/modules/cafe/client";
import { findFurniture, maxWaitersForLevel } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { formatDecimal, formatFactor } from "../../format";
import { ExplainRow, ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";
import { hallFacts } from "../../state/hall-facts";

const perHour = (value: number) => `${formatDecimal(value)}/h`;
const plural = (count: number, one: string, many: string) => `${formatCoins(count)} ${count === 1 ? one : many}`;

/** What each part of the café adds to "clientes/h" (GDD §6), with the player's own numbers. */
export function CustomersExplainer({ snapshot }: { snapshot: GameSnapshot }) {
  const facts = hallFacts(snapshot);
  const { cafe, dining } = snapshot;
  const sets = completeSets(cafe);
  const idleSeats = facts.seats - facts.attendedSeats;
  const canHire = dining.waiters.length < maxWaitersForLevel(snapshot.progress.level);

  return (
    <>
      <ExplainTitle>Clientes por hora</ExplainTitle>
      <ExplainText>Os clientes chegam o tempo todo, mesmo com você fora do jogo.</ExplainText>
      <div className="mt-2">
        <ExplainRow
          icon={<PieceIcon furnitureKey="cadeira_madeira" />}
          name={idleSeats > 0 ? "Lugares com garçom" : "Lugares"}
          amount={idleSeats > 0 ? `${facts.attendedSeats} de ${facts.seats}` : `${facts.seats}`}
          value={perHour(facts.baseFlow)}
        />
        <ExplainRow
          icon={<Icon name="gm-icon-star" />}
          name="Reputação"
          amount={formatStars(dining.reputation)}
          value={`× ${formatFactor(facts.reputationFactor)}`}
        />
        <ExplainRow
          icon={<PieceIcon furnitureKey="vaso_planta" />}
          name="Pontos de decoração"
          amount={formatCoins(cafe.decorScore)}
          value={`× ${formatFactor(1 + facts.decorBonus)}`}
        />
        {facts.warmUpLeftMs > 0 && <ExplainRow icon={<Icon name="gm-icon-clock" />} name="Movimento voltando" value={`× ${formatFactor(facts.movement)}`} />}
        {!facts.isOpen && <ExplainRow icon={<Icon name="gm-icon-close" />} name="Lanchonete fechada" value="× 0" />}
        <ExplainRow icon={<Icon name="gm-icon-customers" />} name="Clientes por hora" value={`${formatCoins(Math.round(facts.flow))}/h`} strong />
      </div>

      {!facts.isOpen && <ExplainTip tone="warning">Ninguém chega enquanto a lanchonete estiver fechada. Toque na porta para abrir.</ExplainTip>}
      {facts.warmUpLeftMs > 0 && (
        <ExplainTip>Você reabriu há pouco: o movimento fica normal em {formatDuration(facts.warmUpLeftMs)}.</ExplainTip>
      )}
      <ChairProblemTips problems={facts.chairProblems} />
      {idleSeats > 0 && (
        <ExplainTip tone="warning">
          {plural(idleSeats, "lugar está", "lugares estão")} sem garçom e não {idleSeats === 1 ? "traz" : "trazem"} clientes:
          cada garçom cuida de {SEATS_PER_WAITER}.{" "}
          {canHire
            ? "Contrate mais um em Equipe."
            : "A equipe já está completa para o seu nível: guarde as cadeiras que sobram no baú e use o espaço para decorar."}
        </ExplainTip>
      )}
      {facts.flow > 0 &&
        (facts.servingsOnCounters === 0 ? (
          <ExplainTip tone="warning">
            O balcão está vazio: quem chegar vai embora sem comer e avalia mal a lanchonete.
          </ExplainTip>
        ) : (
          facts.foodLastsMs !== null && (
            <ExplainTip>
              {plural(facts.servingsOnCounters, "porção", "porções")} no balcão: dá para cerca de{" "}
              {formatDuration(facts.foodLastsMs)} no movimento normal.
            </ExplainTip>
          )
        ))}
      <ExplainTip>
        Para atrair mais gente:{" "}
        {facts.seats < facts.waiterSeats && `mais cadeiras nas mesas (os garçons cuidam de até ${facts.waiterSeats}), `}
        uma reputação alta e mais decoração.
        {sets.length > 0
          ? ` Conjuntos completos: ${sets.map(({ name, points }) => `${name} (+${points})`).join(", ")}.`
          : " Alguns enfeites formam conjuntos e valem mais juntos: a Loja diz quais."}
      </ExplainTip>
    </>
  );
}

const Icon = ({ name }: { name: string }) => <span className={`gm-icon ${name} size-6`} />;

/** The piece as it is in the room, so the player knows it at a glance. */
function PieceIcon({ furnitureKey }: { furnitureKey: string }) {
  const sprite = findFurniture(furnitureKey)?.visual.sprite?.front;
  return sprite && <Image src={sprite} alt="" width={24} height={24} unoptimized className="size-6 object-contain" />;
}

const CHAIR_PROBLEM_TIP: Record<SeatProblem, (n: number) => string> = {
  no_table: (n) =>
    `${plural(n, "cadeira não encosta", "cadeiras não encostam")} em nenhuma mesa. Encoste no lado de uma mesa (não na diagonal).`,
  not_facing: (n) =>
    `${plural(n, "cadeira está virada", "cadeiras estão viradas")} para o lado errado. Clique na cadeira, escolha “Mover, guardar ou vender” e gire até ficar de frente para a mesa.`,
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
