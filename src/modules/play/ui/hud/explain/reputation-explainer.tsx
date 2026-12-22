import { STARTING_STATE } from "@/modules/catalog";
import { REPUTATION_FLOOR_FACTOR, REPUTATION_GAIN_SERVED, REPUTATION_LOSS_MISSED } from "@/modules/dining/client";
import { formatCoins } from "@/modules/economy/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { formatDecimal, formatPercent, formatReputation } from "../../format";
import { ExplainRow, ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";
import { hallFacts } from "../../state/hall-facts";

/** How reputation moves and what it changes (GDD §6). */
export function ReputationExplainer({ snapshot }: { snapshot: GameSnapshot }) {
  const { dining } = snapshot;
  const facts = hallFacts(snapshot);
  const servedToUndoAMiss = REPUTATION_LOSS_MISSED / REPUTATION_GAIN_SERVED;

  return (
    <>
      <ExplainTitle>Reputação: {formatReputation(dining.reputation)}</ExplainTitle>
      <ExplainText>Vai de 0% a 100% e toda lanchonete começa em {formatReputation(STARTING_STATE.reputation)}.</ExplainText>
      <div className="mt-2">
        <ExplainRow label="Cliente comeu" value={`+${formatDecimal(REPUTATION_GAIN_SERVED)}`} />
        <ExplainRow label="Cliente achou o balcão vazio e foi embora" value={`−${formatDecimal(REPUTATION_LOSS_MISSED)}`} />
      </div>
      <ExplainText>
        Cada cliente perdido apaga o ganho de{" "}
        {servedToUndoAMiss === 1 ? "um cliente atendido" : `${formatDecimal(servedToUndoAMiss)} clientes atendidos`}. Vale também com você
        fora do jogo.
      </ExplainText>
      <ExplainText>
        Ela decide quantos clientes vêm: com 0% vêm só {formatPercent(REPUTATION_FLOOR_FACTOR)} dos clientes que os seus
        lugares e a decoração atrairiam; com 100%, todos. Agora vêm {formatPercent(facts.reputationFactor)} (os garçons
        ainda podem limitar).
      </ExplainText>
      <div className="mt-2">
        <ExplainRow label="Clientes atendidos (total)" value={formatCoins(dining.customersServedTotal)} />
        <ExplainRow label="Foram embora sem comer (total)" value={formatCoins(dining.customersMissedTotal)} />
      </div>
      <ExplainTip>
        Para subir: deixe porções no balcão antes de sair do jogo, para durar até você voltar.
        {facts.servingsOnCounters === 0
          ? " Agora o balcão está vazio."
          : facts.foodLastsMs !== null && ` O que está lá agora dura cerca de ${formatDuration(facts.foodLastsMs)} neste ritmo.`}
      </ExplainTip>
    </>
  );
}
