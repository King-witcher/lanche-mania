import { formatStars } from "@/modules/dining/client";
import { ExplainText, ExplainTitle } from "./explain-parts";

/** Who moves the rating up and who moves it down (GDD §6). */
export function ReputationExplainer({ reputation }: { reputation: number }) {
  return (
    <>
      <ExplainTitle>Reputação: {formatStars(reputation)} ★</ExplainTitle>
      <ExplainText>Quem come avalia bem a lanchonete.</ExplainText>
      <ExplainText>Quem não encontra comida avalia mal.</ExplainText>
    </>
  );
}
