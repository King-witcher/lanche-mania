import type { Currency } from "@/modules/catalog";
import { ExplainText, ExplainTitle } from "./explain-parts";

/** Where each currency comes from (GDD §3, §12). */
export function CurrencyExplainer({ currency, premiumPerLevel }: { currency: Currency; premiumPerLevel: number }) {
  return currency === "coins" ? (
    <>
      <ExplainTitle>Moedas</ExplainTitle>
      <ExplainText>
        Cada cliente (ou vizinho) paga o preço da porção que comeu. Subir de nível, missões, desafios, o carimbo do dia e ajudar
        vizinhos também dão moedas.
      </ExplainText>
    </>
  ) : (
    <>
      <ExplainTitle>Diamantes</ExplainTitle>
      <ExplainText>
        Ganha {premiumPerLevel} a cada nível, em algumas missões, nas metas com prazo, nas missões especiais e no carimbo do dia. Não
        existe compra com dinheiro real.
      </ExplainText>
    </>
  );
}
