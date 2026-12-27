"use client";

import { STAR_STEPS } from "@/modules/catalog";
import { formatStars, menuStars, reputationStars } from "@/modules/dining/client";
import type { GameSnapshot } from "../../../application/contracts/snapshot";
import { useNowValue } from "../../clock/use-clock";
import { formatDecimal } from "../../format";
import { hallFacts } from "../../state/hall-facts";
import { cx } from "../../theme";
import { ExplainRow, ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";
import { starVisitText } from "./star-visit-text";

/** What moves the rating, where it goes with the menu of now and who comes to see a high one (GDD §6). What it is good for comes right after, in `CustomersExplainer`. */
export function ReputationExplainer({ snapshot }: { snapshot: GameSnapshot }) {
  const { reputation, starVisit } = snapshot.dining;
  const visitText = useNowValue((nowMs) => starVisitText(starVisit, nowMs));
  const { dishesOnCounters } = hallFacts(snapshot);
  return (
    <>
      <ExplainTitle>Nota da casa: {formatStars(reputation)} ★</ExplainTitle>
      <ExplainText>Quanto mais pratos diferentes no balcão, maior a nota. Ela sobe em algumas horas e cai mais devagar.</ExplainText>
      <StarLadder dishes={dishesOnCounters} />
      <div className="mt-1">
        <ExplainRow
          icon={<span className="gm-icon gm-icon-menu size-6" />}
          amount={menuText(dishesOnCounters)}
          value={goalText(reputation, dishesOnCounters)}
        />
      </div>
      <ExplainTip>{visitText}</ExplainTip>
    </>
  );
}

/** What each rating asks for; the ones the menu of now deserves stand out. */
function StarLadder({ dishes }: { dishes: number }) {
  return (
    <ol className="mt-2 grid grid-cols-5 gap-1 text-center" aria-label="Quantos pratos diferentes cada nota pede">
      {STAR_STEPS.map((step) => (
        <li
          key={step.stars}
          className={cx(
            "rounded-lg border px-0.5 py-1 leading-tight",
            dishes >= step.dishes ? "border-[#d99a26] bg-[#fff1c4]" : "border-[#c99a62]/50 opacity-70",
          )}
        >
          <span className="gm-title block text-sm">{formatDecimal(step.stars)} ★</span>
          <span className="block text-[11px]">
            {step.dishes} {step.dishes === 1 ? "prato" : "pratos"}
          </span>
        </li>
      ))}
    </ol>
  );
}

function menuText(dishes: number): string {
  if (dishes === 0) return "Balcões vazios";
  return `${dishes} ${dishes === 1 ? "prato" : "pratos"} no balcão`;
}

/** Nobody rates an empty menu. */
function goalText(reputation: number, dishes: number): string {
  if (dishes === 0) return "fica como está";
  const goal = menuStars(dishes);
  const stars = reputationStars(reputation);
  const way = goal === stars ? "fica em" : goal > stars ? "sobe até" : "desce até";
  return `${way} ${formatDecimal(goal)} ★`;
}
