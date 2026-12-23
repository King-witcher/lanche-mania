import type { Currency } from "@/modules/catalog";
import { ExplainText, ExplainTitle } from "./explain-parts";

/** The main way to earn each currency (GDD §3); the rest is found by playing. */
export function CurrencyExplainer({ currency, premiumPerLevel }: { currency: Currency; premiumPerLevel: number }) {
  return currency === "coins" ? (
    <>
      <ExplainTitle>Moedas</ExplainTitle>
      <ExplainText>Sirva porções para ganhar moedas</ExplainText>
    </>
  ) : (
    <>
      <ExplainTitle>Diamantes</ExplainTitle>
      <ExplainText>Ganha {premiumPerLevel} por nível e em algumas missões</ExplainText>
    </>
  );
}
