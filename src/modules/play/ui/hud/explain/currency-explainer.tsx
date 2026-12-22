import type { Currency } from "@/modules/catalog";
import { ExplainText, ExplainTitle } from "./explain-parts";

/** Where each currency comes from and where it goes (GDD §3, §4, §12). */
export function CurrencyExplainer({ currency, premiumPerLevel }: { currency: Currency; premiumPerLevel: number }) {
  return currency === "coins" ? (
    <>
      <ExplainTitle>Moedas</ExplainTitle>
      <ExplainText>
        Cada cliente (ou vizinho) paga o preço da porção que comeu. Subir de nível, missões e ajudar vizinhos também dão
        moedas.
      </ExplainText>
      <ExplainText>
        Servem para cozinhar, comprar móveis, pisos e paredes, contratar garçons, ampliar e pedir comida no vizinho.
      </ExplainText>
    </>
  ) : (
    <>
      <ExplainTitle>Diamantes</ExplainTitle>
      <ExplainText>
        Ganha {premiumPerLevel} a cada nível e em algumas missões. Não existe compra com dinheiro real.
      </ExplainText>
      <ExplainText>
        Servem para apressar um prato que está cozinhando (1 Diamante por hora que falta, mínimo 1) e para móveis especiais.
      </ExplainText>
    </>
  );
}
