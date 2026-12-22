import { levelRewardFor, MAX_LEVEL, XP_PER_CUSTOMER_SERVED } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { ProgressView } from "@/modules/progression/client";
import { ExplainText, ExplainTip, ExplainTitle } from "./explain-parts";
import { levelUnlocks } from "./level-unlocks";

/** Where XP comes from and what the next level gives (GDD §7). */
export function ProgressExplainer({ progress }: { progress: ProgressView }) {
  const next = progress.level + 1;
  const missing = progress.xpForNextLevel === null ? null : Math.max(0, progress.xpForNextLevel - progress.xp);
  const reward = levelRewardFor(next);
  const unlocks = levelUnlocks(next);

  return (
    <>
      <ExplainTitle>Nível {progress.level}</ExplainTitle>
      <ExplainText>
        Cada porção vendida a um cliente dá {XP_PER_CUSTOMER_SERVED} XP, mesmo com você fora do jogo. Missões e comer ou
        ajudar na lanchonete de vizinhos também dão XP.
      </ExplainText>
      <ExplainText>Cozinhar e pôr no balcão não dá XP: o que conta é a porção vendida.</ExplainText>
      {missing === null || progress.level >= MAX_LEVEL ? (
        <ExplainTip>Você chegou ao nível máximo.</ExplainTip>
      ) : (
        <ExplainTip>
          Faltam {formatCoins(missing)} XP para o nível {next}: +{formatCoins(reward.coins)} moedas e +{reward.premium}{" "}
          {reward.premium === 1 ? "Grão" : "Grãos"} de Ouro.
          {unlocks.length > 0 && <> Libera: {unlocks.join(", ")}.</>}
        </ExplainTip>
      )}
    </>
  );
}
