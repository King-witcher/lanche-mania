import { FORGIVING_LEVELS } from "@/modules/catalog";
import { formatStars, reputationFactor, type DiningView } from "@/modules/dining/client";
import { formatFactor } from "../../format";
import { ExplainRow, ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";
import { starVisitText } from "./star-visit-text";

/** Who moves the rating up and who moves it down, how many customers it brings and who comes to see 5 stars (GDD §6). */
export function ReputationExplainer({ dining, level, nowMs }: { dining: DiningView; level: number; nowMs: number }) {
  const { reputation } = dining;
  return (
    <>
      <ExplainTitle>Reputação: {formatStars(reputation)} ★</ExplainTitle>
      <ExplainText>Quem come avalia bem a lanchonete.</ExplainText>
      <ExplainText>
        {level > FORGIVING_LEVELS ? "Quem não encontra comida avalia mal." : `Do nível ${FORGIVING_LEVELS + 1} em diante, quem não encontra comida avalia mal.`}
      </ExplainText>
      <div className="mt-1">
        <ExplainRow
          icon={<span className="gm-icon gm-icon-customers size-6" />}
          name="Quanto a nota pesa no movimento"
          amount="Clientes"
          value={`× ${formatFactor(reputationFactor(reputation))}`}
        />
      </div>
      <ExplainTip>{starVisitText(dining, nowMs)}</ExplainTip>
    </>
  );
}
