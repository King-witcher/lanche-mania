import { formatStars } from "@/modules/dining/client";
import { formatDuration } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../../application/snapshot";
import { hallFacts } from "../../state/hall-facts";
import { ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";

/** What reputation is and what moves it (GDD §6). */
export function ReputationExplainer({ snapshot }: { snapshot: GameSnapshot }) {
  const facts = hallFacts(snapshot);

  return (
    <>
      <ExplainTitle>Reputação: {formatStars(snapshot.dining.reputation)} ★</ExplainTitle>
      <ExplainText>
        Clientes que comem na lanchonete deixam avaliações positivas. Quem não encontra comida avalia mal, mas a nota
        cai no máximo 2 estrelas a cada vez que o balcão fica vazio: aí a lanchonete fecha sozinha. Quanto melhor a
        reputação, maior o movimento.
      </ExplainText>
      <ExplainTip>
        Deixe porções no balcão antes de sair do jogo, para durar até você voltar. Se não der, toque na porta e
        feche a lanchonete, na hora ou quando a comida acabar: fechada, a nota não muda.
        {facts.isOpen && facts.servingsOnCounters === 0
          ? " Agora o balcão está vazio."
          : facts.foodLastsMs !== null && ` O que está lá agora dura cerca de ${formatDuration(facts.foodLastsMs)}.`}
      </ExplainTip>
    </>
  );
}
