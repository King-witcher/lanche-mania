import { levelRewardFor } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { unlocksBetween } from "../../../application/level-unlocks";
import type { GameSnapshot } from "../../../application/snapshot";
import { UnlockRow } from "../../level-up/unlock-row";
import { expansionTile, itemTile, lineTile, recipeTile } from "../../level-up/unlock-tiles";
import { PriceTag } from "../currency";
import { ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";

/** What the next level pays and unlocks (GDD §7), before the player gets there. */
export function NextLevelExplainer({ progress: { level, xp, xpForNextLevel }, xpBoost }: Pick<GameSnapshot, "progress" | "xpBoost">) {
  if (xpForNextLevel === null) {
    return (
      <>
        <ExplainTitle>Nível máximo</ExplainTitle>
        <ExplainText>Você já liberou tudo no cardápio e na loja.</ExplainText>
      </>
    );
  }

  const next = level + 1;
  const { recipes, lines, items, expansions, waiterSlots, stoveLevels, xpBoosts } = unlocksBetween(level, next);
  const reward = levelRewardFor(next);

  return (
    <>
      <ExplainTitle>No nível {next}</ExplainTitle>
      <ExplainText>Faltam {formatCoins(xpForNextLevel - xp)} XP.</ExplainText>
      {xpBoost.servingsLeft > 0 && (
        <ExplainTip>
          Boost de XP: o dobro {xpBoost.servingsLeft === 1 ? "na próxima porção vendida" : `nas próximas ${formatCoins(xpBoost.servingsLeft)} porções vendidas`}.
        </ExplainTip>
      )}
      <p className="mt-1 flex items-center gap-3">
        <span>Você ganha</span>
        <PriceTag currency="coins" amount={reward.coins} />
        <PriceTag currency="premium" amount={reward.premium} />
      </p>
      <UnlockRow title="No cardápio" tiles={recipes.map(recipeTile)} />
      <UnlockRow title="Na loja" tiles={[...lines.map(lineTile), ...items.map(itemTile), ...expansions.map(expansionTile)]} />
      {waiterSlots > 0 && (
        <p className="mt-3 flex items-center gap-2 font-semibold">
          <span aria-hidden className="gm-icon gm-icon-staff size-7" />
          Vaga para mais um garçom
        </p>
      )}
      {stoveLevels.map((stoveLevel) => (
        <p key={stoveLevel} className="mt-3 font-semibold">
          Fogões podem evoluir para o nível {stoveLevel}, menos o simples
        </p>
      ))}
      {xpBoosts.map(({ key, name }) => (
        <p key={key} className="mt-3 flex items-center gap-2 font-semibold">
          <span aria-hidden className="gm-icon gm-icon-xp-boost size-7" />
          {name} de boost de XP à venda na Loja
        </p>
      ))}
    </>
  );
}
